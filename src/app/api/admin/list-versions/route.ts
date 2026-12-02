import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const versions = await prisma.listVersion.findMany({ orderBy: { importedAt: "desc" } });
  return NextResponse.json(versions);
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const body = (await req.json()) as { code?: string; inExamUse?: boolean };
  if (!body.code) {
    return NextResponse.json({ error: "code richiesto" }, { status: 400 });
  }
  if (body.inExamUse) {
    await prisma.listVersion.updateMany({ data: { inExamUse: false } });
  }
  const updated = await prisma.listVersion.update({
    where: { code: body.code },
    data: { inExamUse: body.inExamUse ?? undefined },
  });
  return NextResponse.json(updated);
}