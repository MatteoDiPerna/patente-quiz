"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import { siteHeaderStrings } from "@/content/site-header";

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { data: session } = useSession();
  return (
  <>
      {session ? (
        <>
          <Link href="/dashboard" onClick={onNavigate} className="block py-2 sm:inline sm:py-0">
            {siteHeaderStrings.dashboard}
          </Link>
          {session.user.role === "ADMIN" && (
            <Link href="/admin" onClick={onNavigate} className="block py-2 sm:inline sm:py-0">
              {siteHeaderStrings.admin}
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              onNavigate?.();
              void signOut({ callbackUrl: "/" });
            }}
            className="block w-full py-2 text-left text-slate-600 sm:inline sm:w-auto sm:py-0"
          >
            {siteHeaderStrings.signOut}
          </button>
        </>
      ) : (
        <>
          <Link href="/login" onClick={onNavigate} className="block py-2 sm:inline sm:py-0">
            {siteHeaderStrings.login}
          </Link>
          <Link href="/register" onClick={onNavigate} className="block py-2 sm:inline sm:py-0">
            {siteHeaderStrings.register}
          </Link>
        </>
      )}
      <Link href="/privacy" onClick={onNavigate} className="block py-2 text-slate-500 sm:inline sm:py-0">
        {siteHeaderStrings.privacy}
      </Link>
      <Link href="/terms" onClick={onNavigate} className="block py-2 text-slate-500 sm:inline sm:py-0">
        {siteHeaderStrings.terms}
      </Link>
    </>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-3 safe-px">
        <Link href="/" className="shrink-0 font-semibold text-mit-blue">
          {siteHeaderStrings.brand}
        </Link>

        <nav className="hidden items-center gap-3 text-sm sm:flex">
          <NavLinks />
        </nav>

        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 sm:hidden"
          aria-expanded={open}
          aria-label={open ? siteHeaderStrings.menuClose : siteHeaderStrings.menuOpen}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="text-xl leading-none" aria-hidden>
            {open ? "×" : "☰"}
          </span>
        </button>
      </div>

      {open && (
        <nav className="border-t border-slate-100 bg-white px-4 py-2 text-sm sm:hidden safe-px">
          <NavLinks onNavigate={() => setOpen(false)} />
        </nav>
      )}
    </header>
  );
}