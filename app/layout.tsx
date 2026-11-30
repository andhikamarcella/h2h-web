import type { Metadata } from "next";
import { Fredoka, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppStateProvider } from "@/components/providers/AppStateProvider";
import { FloatingBackdrop } from "@/components/layout/FloatingBackdrop";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const mono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  manifest: "/manifest.webmanifest",
  title: {
    default: "H2H UNIVERSE — Hearts2Hearts Ultimate Fan Experience",
    template: "%s | H2H UNIVERSE",
  },
  icons: {
    icon: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Hearts2Hearts_logo.svg/960px-Hearts2Hearts_logo.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail",
    apple: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Hearts2Hearts_logo.svg/960px-Hearts2Hearts_logo.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail",
  },
  description:
    "EIGHT HEARTS. ONE UNIVERSE. INFINITE CONNECTIONS. Explore Hearts2Hearts (하츠투하츠) member profiles, Lemon Tang discography, official schedule, social media hub, and Gemini-powered AI companions.",
  keywords: [
    "Hearts2Hearts",
    "H2H",
    "하츠투하츠",
    "S2U",
    "SM Entertainment",
    "Lemon Tang",
    "The Chase",
    "ICONIC HEART",
    "K-pop",
  ],
  openGraph: {
    title: "H2H UNIVERSE — Hearts2Hearts Ultimate Fan Experience",
    description:
      "Lemon Tang & Frutiger Aero digital fan platform for Hearts2Hearts (Jiwoo, Carmen, Yuha, Stella, Juun, A-na, Ian, Ye-on) with Gemini AI Companions.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${fredoka.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans selection:bg-yellow-200 selection:text-[#162442]">
        <AppStateProvider>
          <FloatingBackdrop />
          <SiteHeader />
          <main className="w-full max-w-full flex-1 overflow-x-clip">{children}</main>
          <SiteFooter />
        </AppStateProvider>
      </body>
    </html>
  );
}
