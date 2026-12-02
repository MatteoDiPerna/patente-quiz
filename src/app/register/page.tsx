"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { registerStrings } from "@/content/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, name }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? registerStrings.genericError);
      return;
    }
    router.push("/login");
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-sm space-y-4">
      <h1 className="text-xl font-semibold">{registerStrings.title}</h1>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <input
        className="w-full rounded border px-3 py-2"
        placeholder={registerStrings.namePlaceholder}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className="w-full rounded border px-3 py-2"
        type="email"
        placeholder={registerStrings.emailPlaceholder}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        className="w-full rounded border px-3 py-2"
        type="password"
        placeholder={registerStrings.passwordPlaceholder}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        minLength={6}
        required
      />
      <button type="submit" className="w-full rounded-lg bg-mit-blue py-2 text-white">
        {registerStrings.submit}
      </button>
      <p className="text-center text-sm">
        {registerStrings.existingUserPrefix}{" "}
        <Link href="/login">{registerStrings.loginLink}</Link>
      </p>
    </form>
  );
}