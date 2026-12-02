"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { QuizRunner } from "@/components/QuizRunner";
import { topicQuizStrings } from "@/content/topic-quiz";

export default function TopicQuizPage() {
  const { topicId } = useParams<{ topicId: string }>();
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
      body: JSON.stringify({ kind: "TOPIC_PRACTICE", topicId, questionCount: 30 }),
    })
      .then((r) => r.json())
      .then(setExam);
  }, [topicId]);

  if (!exam) return <p>{topicQuizStrings.loading}</p>;

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold">{topicQuizStrings.title(topicId)}</h1>
      <QuizRunner
        examId={exam.id}
        items={exam.answers}
        showSubmit
        onSubmitted={() => router.push(`/exam/${exam.id}/result?data=1`)}
      />
    </div>
  );
}