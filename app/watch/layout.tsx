import type { Metadata } from "next";
import Link from "next/link";
import { WatchProvider } from "@/components/watch/WatchContext";
import { WatchNavigation } from "@/components/watch/WatchNavigation";
import { WatchSearchOverlay } from "@/components/watch/WatchSearchOverlay";
import { SeriesInfoModal } from "@/components/watch/SeriesInfoModal";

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
      <div className="min-h-screen bg-[#141414] text-neutral-100 antialiased selection:bg-[#e50914] selection:text-white">
        <WatchNavigation />
        <WatchSearchOverlay />
        <SeriesInfoModal />
        <div className="min-h-[calc(100vh-140px)]">{children}</div>
        <HeartflixFooter />
      </div>
    </WatchProvider>
  );
}

function HeartflixFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#141414] px-4 py-10 text-xs text-neutral-500 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1480px] flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-bold tracking-widest text-neutral-300 uppercase">
            <span className="text-[#e50914]">HEARTFLIX</span> · H2H UNIVERSE
          </p>
          <p className="mt-1 text-neutral-500">
            Streaming official Hearts2Hearts playlists and episodes via YouTube
            Player API. Fan-curated archive; all video copyrights belong to SM
            Entertainment &amp; Hearts2Hearts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-neutral-400">
          <Link href="/watch" className="hover:text-white">
            Heartflix Home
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
