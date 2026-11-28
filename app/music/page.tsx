import type { Metadata } from "next";
import { Disc3 } from "lucide-react";
import { MusicExplorer } from "@/components/music/MusicExplorer";

export const metadata: Metadata = {
  title: "Music & Discography",
  description:
    "Explore Hearts2Hearts' complete verified discography from 'The Chase' and 'STYLE' to 'FOCUS', 'RUDE!', 'Lemon Tang', and 'ICONIC HEART'.",
};

export default function MusicPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 pb-12 sm:px-6">
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-1 text-xs font-extrabold tracking-widest text-sky-600 uppercase">
          <Disc3 className="h-3.5 w-3.5 text-yellow-500" />
          Official Discography · 2025 – 2026
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          Physical Shelf &amp; Music Videos
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Browse every official Hearts2Hearts single album and mini-album with verified tracklists,
          SMTOWN YouTube MV embeds, and streaming links.
        </p>
      </div>

      <MusicExplorer />
    </div>
  );
}
