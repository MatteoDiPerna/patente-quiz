import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";
import { bootstrapAuthEnv } from "@/lib/auth-env";

export const runtime = "nodejs";

bootstrapAuthEnv();

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };