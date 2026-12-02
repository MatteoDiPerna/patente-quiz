"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dashboardStrings } from "@/content/dashboard";

type TopicRow = {
  id: string;
  name: string;
  statementCount: number;
  stats: { totalAnswers: number; correctAnswers: number };
};

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();
  const [topics, setTopics] = useState<TopicRow[]>([]);
  const [summary, setSummary] = useState<{ totalStatements?: number; listVersion?: string }>({});

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    void fetch("/api/topics")
      .then((r) => r.json())
      .then((d) => setTopics(d.topics ?? []));
    void fetch("/api/stats")
      .then((r) => r.json())
      .then((d) => setSummary({ totalStatements: d.totalStatements, listVersion: d.listVersion }));
  }, [status]);

  if (status === "loading") return <p>{dashboardStrings.loading}</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">{dashboardStrings.title}</h1>
      <p className="text-sm text-slate-600">
        {dashboardStrings.listatoLine(summary.listVersion, summary.totalStatements ?? 0)}
      </p>
      <MotionLinks />
      <h2 className="font-semibold">{dashboardStrings.studyByTopic}</h2>
      <ul className="space-y-2">
        {topics.map((t) => {
          const pct =
            t.stats.totalAnswers > 0
              ? Math.round((t.stats.correctAnswers / t.stats.totalAnswers) * 100)
              : null;
          return (
            <li
              key={t.id}
              className="flex flex-col gap-2 rounded-lg border bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <span className="text-xs text-slate-500">{t.id}</span>
                <p className="text-sm font-medium">{t.name}</p>
                <p className="text-xs text-slate-500">{dashboardStrings.topicStats(t.statementCount, pct)}</p>
              </div>
              <Link
                href={`/quiz/topic/${t.id}`}
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-mit-blue/30 px-4 text-sm font-medium text-mit-blue touch-manipulation sm:min-h-0 sm:border-0 sm:px-0"
              >
                {dashboardStrings.practiceLink}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function MotionLinks() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      <Link
        href="/simulation"
        className="rounded-xl border-2 border-mit-blue bg-mit-blue/5 p-4 font-semibold text-mit-blue"
      >
        {dashboardStrings.simulationCard}
      </Link>
      <Link href="/review" className="rounded-xl border p-4 font-semibold">
        {dashboardStrings.reviewCard}
      </Link>
    </div>
  );
}