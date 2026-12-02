"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { QuizRunner } from "@/components/QuizRunner";
import { simulationStrings } from "@/content/simulation";

export default function SimulationPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"random" | "weighted" | null>(null);
  const [exam, setExam] = useState<{
    id: string;
    answers: Array<{
      position: number;
      statement: { id: string; text: string; figureRef: number | null; imagePath: string | null };
    }>;
  } | null>(null);

  async function start(kind: "OFFICIAL_SIMULATION" | "OFFICIAL_WEIGHTED_2024") {
    setMode(kind === "OFFICIAL_SIMULATION" ? "random" : "weighted");
    const res = await fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind }),
    });
    setExam(await res.json());
  }

  if (!exam) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">{simulationStrings.title}</h1>
        <p className="text-sm text-slate-600">{simulationStrings.rules}</p>
        <button
          type="button"
          onClick={() => void start("OFFICIAL_SIMULATION")}
          className="min-h-12 w-full touch-manipulation rounded-lg bg-mit-blue py-3 font-semibold text-white"
        >
          {simulationStrings.startRandom}
        </button>
        <button
          type="button"
          onClick={() => void start("OFFICIAL_WEIGHTED_2024")}
          className="min-h-12 w-full touch-manipulation rounded-lg border py-3 font-semibold"
        >
          {simulationStrings.startWeighted}
        </button>
        <p className="text-xs text-slate-500">{simulationStrings.disclaimer}</p>
        <Link href="/dashboard" className="text-sm text-mit-blue">
          {simulationStrings.backDashboard}
        </Link>
      </div>
    );
  }

  return (
    <div>
      <p className="mb-2 text-xs text-slate-500">
        {simulationStrings.modeLabel}{" "}
        {mode === "weighted" ? simulationStrings.modeWeighted : simulationStrings.modeRandom}
      </p>
      <QuizRunner
        examId={exam.id}
        items={exam.answers}
        durationSec={20 * 60}
        showSubmit
        onSubmitted={() => router.push(`/exam/${exam.id}/result`)}
      />
    </div>
  );
}