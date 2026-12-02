export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/dashboard/:path*", "/quiz/:path*", "/simulation/:path*", "/review/:path*", "/exam/:path*", "/admin/:path*"],
};