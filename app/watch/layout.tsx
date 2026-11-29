import type { Metadata } from "next";
import Link from "next/link";
import localFont from "next/font/local";
import { Bebas_Neue } from "next/font/google";
import { WatchProvider } from "@/components/watch/WatchContext";
import { WatchNavigation } from "@/components/watch/WatchNavigation";
import { WatchSearchOverlay } from "@/components/watch/WatchSearchOverlay";
import { SeriesInfoModal } from "@/components/watch/SeriesInfoModal";
import { CastProfileModal } from "@/components/watch/CastProfileModal";
import { HoverPreviewPortal } from "@/components/watch/HoverPreviewPortal";
import { MobilePreviewSheet } from "@/components/watch/MobilePreviewSheet";
import { HeartflixIntro } from "@/components/watch/HeartflixIntro";
import { HeartflixLogo } from "@/components/watch/HeartflixLogo";
import "./heartflix.css";

const netflixSans = localFont({
  src: [
    { path: "./fonts/NetflixSans-Light.otf", weight: "300", style: "normal" },
    { path: "./fonts/NetflixSans-Regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/NetflixSans-Medium.otf", weight: "500", style: "normal" },
    { path: "./fonts/NetflixSans-Bold.otf", weight: "700", style: "normal" },
  ],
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
        <HeartflixIntro />
        <WatchNavigation />
        <WatchSearchOverlay />
        <HoverPreviewPortal />
        <MobilePreviewSheet />
        <SeriesInfoModal />
        <CastProfileModal />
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
          <div className="flex items-center gap-3">
            <HeartflixLogo className="h-5 w-auto sm:h-6" />
            <span className="h-6 w-[1.5px] bg-neutral-600 sm:h-7" aria-hidden="true" />
            <img
              src="/images/h2h-crest-logo.png"
              alt="Hearts2Hearts"
              width={52}
              height={52}
              className="-mx-1.5 -my-2 h-11 w-11 object-contain sm:h-13 sm:w-13"
            />
          </div>
          <p className="mt-2 max-w-xl text-[11px] text-neutral-400">
            Streaming Hearts2Hearts&apos; official series, variety shows,
            behind-the-scenes episodes, and member vlogs on Heartflix. Video
            copyrights belong to SM Entertainment &amp; Hearts2Hearts.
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
