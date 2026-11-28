import type { Metadata } from "next";
import { ImageIcon } from "lucide-react";
import { GalleryExplorer } from "@/components/gallery/GalleryExplorer";

export const metadata: Metadata = {
  title: "Gallery & Photocards",
  description:
    "Browse official Hearts2Hearts MV frames, performance stills, and interactive holographic digital scrapbook photocards.",
};

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 pb-12 sm:px-6">
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-1 text-xs font-extrabold tracking-widest text-sky-600 uppercase">
          <ImageIcon className="h-3.5 w-3.5 text-pink-500" />
          Visual Archive &amp; Scrapbook
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          Media Gallery &amp; Photocard Binder
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Inspect official SMTOWN music video frames in a zoomable lightbox, save your favorite
          moments, and flip interactive digital photocard emblems for all eight members.
        </p>
      </div>

      <GalleryExplorer />
    </div>
  );
}
