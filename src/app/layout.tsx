import type { Metadata } from "next";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/barlow-condensed/700.css";
import "@fontsource/barlow-condensed/800.css";
import "@fontsource/barlow-condensed/900.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/600.css";
import "./globals.css";
import { PlatformProvider } from "@/context/PlatformContext";
import { AppShell } from "@/components/layout/AppShell";
import { getSiteUrl } from "@/lib/supabase/config";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "wired.in — Nätverket för unga svenska entreprenörer",
    template: "%s · wired.in",
  },
  description:
    "Sveriges plattform för unga byggare, e-com-grundare, appskapare och investerare. Dela projekt, följ siffror och väx tillsammans.",
  keywords: [
    "entreprenörer sverige",
    "startups sverige",
    "e-handel",
    "dropshipping",
    "indie hackers sverige",
    "wired.in",
  ],
  openGraph: {
    type: "website",
    locale: "sv_SE",
    url: siteUrl,
    siteName: "wired.in",
    title: "wired.in — Nätverket för unga svenska entreprenörer",
    description:
      "Dela dina projekt, visa verifierade milstolpar och anslut till andra svenska byggare.",
  },
  twitter: {
    card: "summary_large_image",
    title: "wired.in — Nätverket för unga svenska entreprenörer",
    description:
      "Sveriges plattform för unga byggare, e-com-grundare, appskapare och investerare.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="sv" className="dark">
      <body className="min-h-screen bg-black text-zinc-100 antialiased">
        <PlatformProvider>
          <AppShell>{children}</AppShell>
        </PlatformProvider>
      </body>
    </html>
  );
}
