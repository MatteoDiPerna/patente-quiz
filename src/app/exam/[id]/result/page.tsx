"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { examResultStrings } from "@/content/exam-result";

type Answer = {
  position: number;
  userAnswer: boolean | null;
  isCorrect: boolean | null;
  statement: { text: string; correctAnswer: boolean };
};

type Exam = {
  kind: string;
  passed: boolean | null;
  errorCount: number | null;
  questionCount: number;
  maxErrors: number;
  answers: Answer[];
};

export default function ExamResultPage() {
  const { id } = useParams<{ id: string }>();
  const [exam, setExam] = useState<Exam | null>(null);

  useEffect(() => {
    void fetch(`/api/exams/${id}`)
      .then((r) => r.json())
      .then(setExam);
  }, [id]);

  if (!exam) return <p>{examResultStrings.loading}</p>;

  const wrong = exam.answers.filter((a) => a.isCorrect === false);
  const isOfficial = exam.kind.includes("OFFICIAL");

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">
        {exam.passed ? examResultStrings.passed : examResultStrings.failed}
      </h1>
      <p className="text-sm">
        {examResultStrings.errorsLine(
          exam.errorCount,
          exam.questionCount,
          exam.maxErrors,
          isOfficial
        )}
      </p>
      {wrong.length > 0 && (
        <div>
          <h2 className="font-semibold">{examResultStrings.wrongAnswersTitle}</h2>
          <ul className="mt-2 space-y-3 text-sm">
            {wrong.map((a) => (
              <li key={a.position} className="rounded border bg-white p-3">
                <p>{a.statement.text}</p>
                <p className="mt-1 text-slate-600">
                  {examResultStrings.yourAnswerLabel}{" "}
                  {examResultStrings.yourAnswer(a.userAnswer)} · {examResultStrings.correctLabel}{" "}
                  {examResultStrings.correctAnswer(a.statement.correctAnswer)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Link href="/dashboard" className="inline-block text-mit-blue">
        {examResultStrings.backDashboard}
      </Link>
    </div>
  );
}