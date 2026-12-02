import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteHeader } from "@/components/SiteHeader";
import { siteMeta } from "@/content/meta";

export const metadata: Metadata = {
  title: siteMeta.title,
  description: siteMeta.description,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: siteMeta.title,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#003882",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="pb-safe">
        <Providers>
          <SiteHeader />
          <main className="mx-auto min-h-[calc(100dvh-4rem)] max-w-3xl px-4 py-4 pb-8 safe-px sm:py-6">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}