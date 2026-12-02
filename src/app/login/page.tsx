"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginStrings } from "@/content/auth";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await signIn("credentials", { email, password, redirect: false });
    if (res?.error === "Configuration") {
      setError(
        "Configurazione auth su Netlify: imposta NEXTAUTH_SECRET e NEXTAUTH_URL, poi redeploy. Vedi /api/health"
      );
    } else if (res?.error) setError(loginStrings.invalidCredentials);
    else router.push("/dashboard");
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-xl font-semibold">{loginStrings.title}</h1>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <input
        className="w-full rounded border px-3 py-2"
        type="email"
        placeholder={loginStrings.emailPlaceholder}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        className="w-full rounded border px-3 py-2"
        type="password"
        placeholder={loginStrings.passwordPlaceholder}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <button type="submit" className="w-full rounded-lg bg-mit-blue py-2 text-white">
        {loginStrings.submit}
      </button>
      <p className="text-center text-sm">
        {loginStrings.newUserPrefix}{" "}
        <Link href="/register">{loginStrings.registerLink}</Link>
      </p>
    </form>
  );
}