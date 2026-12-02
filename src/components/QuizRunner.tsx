"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { trueFalse } from "@/content/common";
import { quizRunnerStrings } from "@/content/quiz-runner";

export type QuizItem = {
  position: number;
  statement: {
    id: string;
    text: string;
    figureRef: number | null;
    imagePath: string | null;
  };
};

type Props = {
  examId: string;
  items: QuizItem[];
  durationSec?: number;
  showSubmit: boolean;
  onSubmitted: (result: unknown) => void;
};

export function QuizRunner({ examId, items, durationSec = 0, showSubmit, onSubmitted }: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean | null>>({});
  const [remaining, setRemaining] = useState(durationSec);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (durationSec <= 0) return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(t);
          void doSubmit();
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationSec]);

  const current = items[index];

  async function doSubmit() {
    setSubmitting(true);
    const res = await fetch(`/api/exams/${examId}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers }),
    });
    const data = await res.json();
    setSubmitting(false);
    if (res.ok) onSubmitted(data);
  }

  function setAnswer(v: boolean) {
    setAnswers((a) => ({ ...a, [current.position]: v }));
  }

  const fmt = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>{quizRunnerStrings.questionProgress(index + 1, items.length)}</span>
        {durationSec > 0 && <span className="font-mono font-medium">⏱ {fmt}</span>}
      </div>
      {(current.statement.imagePath || current.statement.figureRef) && (
        <div className="relative mx-auto aspect-square w-full max-w-xs overflow-hidden rounded-lg border bg-white">
          {current.statement.imagePath ? (
            <Image
              src={current.statement.imagePath}
              alt={
                current.statement.figureRef
                  ? quizRunnerStrings.figureAlt(current.statement.figureRef)
                  : quizRunnerStrings.figureAltGeneric
              }
              fill
              className="object-contain p-2"
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center p-4 text-center text-sm text-slate-500">
              {quizRunnerStrings.figurePlaceholder(current.statement.figureRef!)}
            </div>
          )}
        </div>
      )}
      <p className="text-base leading-snug sm:text-lg">{current.statement.text}</p>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setAnswer(true)}
          className={`min-h-[3.25rem] touch-manipulation rounded-xl py-4 text-lg font-bold sm:min-h-[3.5rem] ${
            answers[current.position] === true
              ? "bg-emerald-600 text-white"
              : "bg-white border-2 border-emerald-600 text-emerald-700"
          }`}
        >
          {trueFalse.veroUpper}
        </button>
        <button
          type="button"
          onClick={() => setAnswer(false)}
          className={`min-h-[3.25rem] touch-manipulation rounded-xl py-4 text-lg font-bold sm:min-h-[3.5rem] ${
            answers[current.position] === false
              ? "bg-rose-600 text-white"
              : "bg-white border-2 border-rose-600 text-rose-700"
          }`}
        >
          {trueFalse.falsoUpper}
        </button>
      </div>
      <div className="flex flex-wrap justify-between gap-2 pb-2">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => i - 1)}
          className="min-h-11 touch-manipulation rounded-lg border px-4 py-2 text-sm disabled:opacity-40"
        >
          {quizRunnerStrings.back}
        </button>
        {index < items.length - 1 ? (
          <button
            type="button"
            onClick={() => setIndex((i) => i + 1)}
            className="min-h-11 touch-manipulation rounded-lg bg-mit-blue px-4 py-2 text-sm text-white"
          >
            {quizRunnerStrings.next}
          </button>
        ) : showSubmit ? (
          <button
            type="button"
            disabled={submitting}
            onClick={() => void doSubmit()}
            className="min-h-11 touch-manipulation rounded-lg bg-mit-blue px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {submitting ? quizRunnerStrings.submitting : quizRunnerStrings.submit}
          </button>
        ) : null}
      </div>
    </div>
  );
}