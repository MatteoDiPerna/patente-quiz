/**
 * Allinea env NextAuth su Netlify/Vercel (runtime serverless).
 * Chiamare prima di NextAuth() e nel middleware.
 */
export function bootstrapAuthEnv(): void {
  if (!process.env.NEXTAUTH_SECRET && process.env.AUTH_SECRET) {
    process.env.NEXTAUTH_SECRET = process.env.AUTH_SECRET;
  }

  if (process.env.NEXTAUTH_URL) return;

  const candidate =
    process.env.URL ?? process.env.DEPLOY_PRIME_URL ?? process.env.DEPLOY_URL ?? process.env.VERCEL_URL;

  if (!candidate) return;

  process.env.NEXTAUTH_URL = candidate.startsWith("http") ? candidate : `https://${candidate}`;
}

export function authEnvStatus() {
  bootstrapAuthEnv();
  return {
    hasSecret: Boolean(process.env.NEXTAUTH_SECRET?.trim()),
    hasNextAuthUrl: Boolean(process.env.NEXTAUTH_URL?.trim()),
    hasDatabaseUrl: Boolean(process.env.DATABASE_URL?.trim()),
    nodeEnv: process.env.NODE_ENV ?? "unknown",
  };
}