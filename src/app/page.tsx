import Link from "next/link";
import { homeStrings } from "@/content/home";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-mit-blue">{homeStrings.title}</h1>
      <p className="text-slate-700">{homeStrings.intro}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        {homeStrings.bullets.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <Link href="/register" className="rounded-lg bg-mit-blue px-4 py-2 text-white">
          {homeStrings.ctaRegister}
        </Link>
        <Link href="/login" className="rounded-lg border px-4 py-2">
          {homeStrings.ctaLogin}
        </Link>
      </div>
      <p className="text-xs text-slate-500">
        {homeStrings.footerPrefix}{" "}
        <Link href="/privacy" className="underline">
          {homeStrings.footerPrivacyLink}
        </Link>
        .
      </p>
    </div>
  );
}