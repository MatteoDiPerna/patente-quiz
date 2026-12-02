import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const exam = await prisma.examSession.findFirst({
    where: { id, userId: session.user.id },
    include: {
      answers: {
        orderBy: { position: "asc" },
        include: {
          statement: {
            select: { text: true, correctAnswer: true, imagePath: true, figureRef: true },
          },
        },
      },
    },
  });
  if (!exam) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(exam);
}