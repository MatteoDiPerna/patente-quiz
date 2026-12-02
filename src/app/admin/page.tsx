"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { adminStrings } from "@/content/admin";

type Coverage = {
  listVersion?: { code: string; statementCount: number; inExamUse: boolean };
  imported?: number;
  withImage?: number;
  withRef?: number;
  imagePathCoveragePct?: number;
  researchCoverage?: { coverage_pct?: number; gates?: Record<string, boolean> };
};

type ListVersion = { code: string; inExamUse: boolean; statementCount: number };

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<Coverage | null>(null);
  const [versions, setVersions] = useState<ListVersion[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  useEffect(() => {
    if (session?.user?.role !== "ADMIN") return;
    void fetch("/api/admin/coverage")
      .then((r) => r.json())
      .then(setData);
    void fetch("/api/admin/list-versions")
      .then((r) => r.json())
      .then(setVersions);
  }, [session]);

  async function setInExamUse(code: string) {
    await fetch("/api/admin/list-versions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, inExamUse: true }),
    });
    const vs = await fetch("/api/admin/list-versions").then((r) => r.json());
    setVersions(vs);
  }

  if (status === "loading") return <p>{adminStrings.loading}</p>;
  if (session?.user?.role !== "ADMIN") return <p>{adminStrings.forbidden}</p>;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">{adminStrings.title}</h1>

      <section className="rounded border border-slate-200 p-4 dark:border-slate-700">
        <h2 className="font-semibold">{adminStrings.coverageTitle}</h2>
        <ul className="mt-2 text-sm text-slate-700 dark:text-slate-300">
          <li>
            {adminStrings.activeList} {data?.listVersion?.code ?? adminStrings.missingValue}
          </li>
          <li>
            {adminStrings.statementsInDb} {data?.imported ?? adminStrings.missingValue}
          </li>
          <li>
            {adminStrings.mappedFigures} {data?.withImage ?? 0} / {data?.withRef ?? 0} (
            {data?.imagePathCoveragePct ?? 0}%)
          </li>
          <li>
            {adminStrings.researchReport} {data?.researchCoverage?.coverage_pct ?? adminStrings.missingValue}%
          </li>
        </ul>
      </section>

      <section className="rounded border border-slate-200 p-4 dark:border-slate-700">
        <h2 className="font-semibold">{adminStrings.versionsTitle}</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {versions.map((v) => (
            <li key={v.code} className="flex items-center gap-3">
              <span>{adminStrings.versionLine(v.code, v.statementCount, v.inExamUse)}</span>
              {!v.inExamUse && (
                <button
                  type="button"
                  className="rounded bg-slate-800 px-2 py-1 text-xs text-white"
                  onClick={() => void setInExamUse(v.code)}
                >
                  {adminStrings.setInExamUse}
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-slate-500">
        {adminStrings.reimportHint} <code>{adminStrings.reimportCommand}</code>
      </p>
    </div>
  );
}