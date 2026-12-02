"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { QuizRunner } from "@/components/QuizRunner";
import { reviewStrings } from "@/content/review";

export default function ReviewPage() {
  const router = useRouter();
  const [exam, setExam] = useState<{
    id: string;
    answers: Array<{
      position: number;
      statement: { id: string; text: string; figureRef: number | null; imagePath: string | null };
    }>;
  } | null>(null);

  useEffect(() => {
    void fetch("/api/exams", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "WRONG_REVIEW", questionCount: 30 }),
    })
      .then((r) => r.json())
      .then(setExam);
  }, []);

  if (!exam) return <p>{reviewStrings.loading}</p>;

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">{reviewStrings.title}</h1>
      <QuizRunner
        examId={exam.id}
        items={exam.answers}
        showSubmit
        onSubmitted={() => router.push(`/exam/${exam.id}/result`)}
      />
    </div>
  );
}