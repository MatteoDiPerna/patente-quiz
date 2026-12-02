import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const patchSchema = z.object({
  ministryKey: z.string().min(3),
  verificationStatus: z.enum(["PENDING", "VERIFIED", "APPROVED", "REJECTED"]),
});

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const lv = await prisma.listVersion.findFirst({ where: { inExamUse: true } });
  if (!lv) return NextResponse.json({ error: "Nessun listato attivo" }, { status: 404 });

  const updated = await prisma.statement.update({
    where: {
      listVersionId_ministryKey: {
        listVersionId: lv.id,
        ministryKey: parsed.data.ministryKey,
      },
    },
    data: { verificationStatus: parsed.data.verificationStatus },
    select: { id: true, ministryKey: true, verificationStatus: true },
  });
  return NextResponse.json(updated);
}