import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// Netlify espone URL=https://nome.netlify.app se NEXTAUTH_URL non è impostata
if (!process.env.NEXTAUTH_URL && process.env.URL) {
  process.env.NEXTAUTH_URL = process.env.URL;
}

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };