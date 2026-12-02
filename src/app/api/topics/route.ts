import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const topics = await prisma.topic.findMany({ orderBy: { sortOrder: "asc" } });
  const stats = await prisma.userTopicStat.findMany({
    where: { userId: session.user.id },
  });
  const statMap = Object.fromEntries(stats.map((s) => [s.topicId, s]));

  const counts = await prisma.statement.groupBy({
    by: ["topicId"],
    _count: true,
    where: { verificationStatus: "APPROVED" },
  });
  const countMap = Object.fromEntries(counts.map((c) => [c.topicId, c._count]));

  return NextResponse.json({
    topics: topics.map((t) => ({
      ...t,
      statementCount: countMap[t.id] ?? 0,
      stats: statMap[t.id] ?? { totalAnswers: 0, correctAnswers: 0 },
    })),
  });
}