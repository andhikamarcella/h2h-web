"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Maximize2, X } from "lucide-react";
import { useAutoHideChrome } from "@/lib/watch/useAutoHideChrome";
import { useWatch } from "./WatchContext";

export function FloatingMiniPlayer() {
  const pathname = usePathname();
  const { miniPlayer, closeMiniPlayer } = useWatch();
  const chromeHidden = useAutoHideChrome(true);

  if (
    !miniPlayer ||
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts")
  ) {
    return null;
  }

  const start = Math.max(0, Math.floor(miniPlayer.startSeconds || 0));
  const embedSrc = `https://www.youtube-nocookie.com/embed/${miniPlayer.videoId}?autoplay=1&start=${start}&rel=0`;

  return (
    <aside
      aria-label="Floating Mini-Player"
      className={`fixed right-4 z-50 w-[min(calc(100vw-32px),320px)] overflow-hidden rounded-lg border border-white/20 bg-[#141414] shadow-[0_16px_40px_rgba(0,0,0,0.85)] transition-[bottom] duration-300 md:bottom-5 ${
        chromeHidden ? "bottom-4" : "bottom-[72px]"
      }`}
      style={{ marginBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="flex items-center justify-between gap-2 bg-[#1e1e1e] px-2.5 py-1.5">
        <p className="min-w-0 truncate text-[11px] font-semibold text-neutral-200">
          {miniPlayer.title}
        </p>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href={`/watch/player/${miniPlayer.videoId}?t=${start}`}
            onClick={closeMiniPlayer}
            className="flex h-6 w-6 items-center justify-center rounded text-neutral-300 transition hover:bg-white/15 hover:text-white"
            aria-label="Expand back to full player"
            title="Expand"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={closeMiniPlayer}
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded text-neutral-300 transition hover:bg-white/15 hover:text-white"
            aria-label="Close mini-player"
            title="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="aspect-video w-full bg-black">
        <iframe
          src={embedSrc}
          title={miniPlayer.title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    </aside>
  );
}
