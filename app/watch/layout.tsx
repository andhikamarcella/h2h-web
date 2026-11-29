import type { Metadata } from "next";
import Link from "next/link";
import { Bebas_Neue, Inter } from "next/font/google";
import { H2HLogo } from "@/components/brand/H2HLogo";
import { WatchProvider } from "@/components/watch/WatchContext";
import { WatchNavigation } from "@/components/watch/WatchNavigation";
import { WatchSearchOverlay } from "@/components/watch/WatchSearchOverlay";
import { SeriesInfoModal } from "@/components/watch/SeriesInfoModal";
import { HoverPreviewPortal } from "@/components/watch/HoverPreviewPortal";
import { MobilePreviewSheet } from "@/components/watch/MobilePreviewSheet";
import { HeartflixLogo } from "@/components/watch/HeartflixLogo";
import "./heartflix.css";

const netflixSans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-netflix-sans",
  display: "swap",
});

const netflixDisplay = Bebas_Neue({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-netflix-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Heartflix · H2H UNIVERSE — Official Hearts2Hearts Streaming",
  description:
    "Stream Hearts Chase, Two Three H2H, S2cret Diary, Crunchy Hearts, BH2ND, and Hearts2Hearts member vlogs on Heartflix.",
};

export default function WatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WatchProvider>
      <div
        className={`${netflixSans.variable} ${netflixDisplay.variable} heartflix-shell min-h-screen bg-[#141414] text-neutral-100 antialiased selection:bg-[#e50914] selection:text-white`}
      >
        <WatchNavigation />
        <WatchSearchOverlay />
        <HoverPreviewPortal />
        <MobilePreviewSheet />
        <SeriesInfoModal />
        <div className="min-h-[calc(100vh-120px)]">{children}</div>
        <HeartflixFooter />
      </div>
    </WatchProvider>
  );
}

function HeartflixFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#141414] px-4 py-8 text-xs text-neutral-500 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1520px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <HeartflixLogo className="h-4 w-auto" />
            <span className="h-3.5 w-[1.5px] bg-neutral-600" aria-hidden="true" />
            <H2HLogo className="h-4 w-auto brightness-0 invert opacity-50" />
          </div>
          <p className="mt-2 max-w-xl text-[11px] text-neutral-500">
            Streaming official Hearts2Hearts playlists and episodes. Fan-curated
            archive; all video copyrights belong to SM Entertainment &amp;
            Hearts2Hearts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-neutral-400">
          <Link href="/watch" className="hover:text-white">
            Home
          </Link>
          <Link href="/watch/series" className="hover:text-white">
            Series
          </Link>
          <Link href="/watch/episodes" className="hover:text-white">
            Episodes
          </Link>
          <Link href="/watch/my-list" className="hover:text-white">
            My List
          </Link>
          <a
            href="https://www.youtube.com/channel/UC7Q3HUnJA3nvjZR2JeMn2Cw/playlists"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            Official YouTube
          </a>
          <Link href="/" className="text-neutral-300 hover:text-white">
            Back to Universe
          </Link>
        </div>
      </div>
    </footer>
  );
}
