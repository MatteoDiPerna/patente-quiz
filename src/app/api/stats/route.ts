import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const lastExams = await prisma.examSession.findMany({
    where: { userId: session.user.id, status: "SUBMITTED" },
    orderBy: { submittedAt: "desc" },
    take: 10,
  });

  const topicStats = await prisma.userTopicStat.findMany({
    where: { userId: session.user.id },
    include: { topic: true },
  });

  const lv = await prisma.listVersion.findFirst({ where: { inExamUse: true } });
  const totalStatements = lv
    ? await prisma.statement.count({ where: { listVersionId: lv.id, verificationStatus: "APPROVED" } })
    : 0;

  return NextResponse.json({ lastExams, topicStats, totalStatements, listVersion: lv?.code });
}