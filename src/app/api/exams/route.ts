import { ExamKind } from "@prisma/client";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createExam } from "@/lib/exam";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const kind = body.kind as ExamKind;
  const allowed: ExamKind[] = [
    "TOPIC_PRACTICE",
    "OFFICIAL_SIMULATION",
    "OFFICIAL_WEIGHTED_2024",
    "WRONG_REVIEW",
  ];
  if (!allowed.includes(kind)) return NextResponse.json({ error: "Tipo non valido" }, { status: 400 });

  try {
    const exam = await createExam(session.user.id, kind, {
      topicId: body.topicId,
      questionCount: body.questionCount,
    });
    return NextResponse.json(exam);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}