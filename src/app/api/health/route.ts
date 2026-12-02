import { NextResponse } from "next/server";
import { authEnvStatus } from "@/lib/auth-env";

/** Diagnostica deploy (no segreti esposti). Rimuovere o proteggere se non serve più. */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    auth: authEnvStatus(),
    hint:
      authEnvStatus().hasSecret === false
        ? "Imposta NEXTAUTH_SECRET nelle env Netlify e redeploy."
        : undefined,
  });
}