import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { readFileSync, existsSync } from "fs";
import { join } from "path";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const lv = await prisma.listVersion.findFirst({ where: { inExamUse: true } });
  const imported = lv
    ? await prisma.statement.count({ where: { listVersionId: lv.id } })
    : 0;
  const withImage = lv
    ? await prisma.statement.count({ where: { listVersionId: lv.id, imagePath: { not: null } } })
    : 0;
  const withRef = lv
    ? await prisma.statement.count({ where: { listVersionId: lv.id, figureRef: { not: null } } })
    : 0;

  const coverageJson = existsSync(join(process.cwd(), "research/coverage_status.json"))
    ? JSON.parse(readFileSync(join(process.cwd(), "research/coverage_status.json"), "utf-8"))
    : null;

  return NextResponse.json({
    listVersion: lv,
    imported,
    withImage,
    withRef,
    imagePathCoveragePct: withRef ? Math.round((withImage / withRef) * 10000) / 100 : 0,
    researchCoverage: coverageJson,
  });
}