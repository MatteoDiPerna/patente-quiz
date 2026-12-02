import { withAuth } from "next-auth/middleware";
import { bootstrapAuthEnv } from "@/lib/auth-env";

bootstrapAuthEnv();

export default withAuth({
  secret: process.env.NEXTAUTH_SECRET,
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/quiz/:path*",
    "/simulation/:path*",
    "/review/:path*",
    "/exam/:path*",
    "/admin/:path*",
  ],
};