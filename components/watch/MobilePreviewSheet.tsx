"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Eye,
  Info,
  Play,
  Plus,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { useWatch } from "./WatchContext";
import {
  formatLastWatchedRelative,
  formatRemainingTime,
  formatSecondsClock,
} from "./watch-helpers";

export function MobilePreviewSheet() {
  const {
    mobileSheetEpisode,
    closeMobileSheet,
    getSeries,
    getProgressForVideo,
    isInMyList,
    toggleMyList,
    isWatched,
    toggleWatched,
    openInfoModal,
  } = useWatch();

  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (!mobileSheetEpisode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileSheet();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileSheetEpisode, closeMobileSheet]);

  if (!mobileSheetEpisode) return null;

  const ep = mobileSheetEpisode;
  const parentSeries = getSeries(ep.seriesSlug);
  const progress = getProgressForVideo(ep.videoId);
  const saved = isInMyList("episode", ep.videoId);
  const watched = isWatched(ep.videoId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-xs lg:hidden"
      onClick={closeMobileSheet}
      role="dialog"
      aria-modal="true"
      aria-label={`${ep.title} quick preview`}
    >
      <div
        className="heartflix-sheet-up relative w-full max-w-lg overflow-hidden rounded-t-2xl bg-[#181818] text-neutral-100 shadow-2xl ring-1 ring-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Pull Bar */}
        <div className="flex items-center justify-center py-2">
          <span className="h-1 w-10 rounded-full bg-white/30" />
        </div>

        <button
          type="button"
          onClick={closeMobileSheet}
          className="absolute top-3 right-3 z-30 flex h-8 w-8 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/25"
          aria-label="Close preview sheet"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Live Muted Preview Header */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <img
            src={ep.thumbnailFallback}
            alt={ep.title}
            className="h-full w-full object-cover"
          />
          <iframe
            src={`https://www.youtube.com/embed/${ep.videoId}?autoplay=1&mute=${muted ? 1 : 0}&controls=0&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&start=${progress && progress.currentTime > 5 ? Math.floor(progress.currentTime) : 10}`}
            title={`${ep.title} preview`}
            allow="autoplay; encrypted-media"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.06] border-0"
            tabIndex={-1}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-black/20" />

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="absolute right-3 bottom-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/65 text-white"
            aria-label={muted ? "Unmute preview" : "Mute preview"}
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        {/* Metadata & Actions */}
        <div className="space-y-3 px-4 pt-2 pb-6">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#e50914] uppercase">
              {ep.seriesTitle}
              {ep.episodeNumber !== undefined ? ` · EP.${ep.episodeNumber}` : ""}
            </p>
            <h2 className="mt-0.5 text-base font-bold leading-snug text-white">
              {ep.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-300">
              <span>{parentSeries?.releaseYear ?? "2025"}</span>
              <span className="rounded-xs border border-white/30 px-1 text-[9px] font-semibold text-white">
                {parentSeries?.maturityRating ?? "ALL"}
              </span>
              <span>{ep.duration}</span>
              <span className="rounded-xs border border-white/25 px-1 text-[9px] font-semibold text-neutral-200">
                {parentSeries?.qualityTag ?? "HD"}
              </span>
              {progress && (
                <span className="text-white">
                  · Paused {formatSecondsClock(progress.currentTime)} (
                  {formatRemainingTime(progress.currentTime, progress.durationSeconds)},{" "}
                  {formatLastWatchedRelative(progress.updatedAt)})
                </span>
              )}
            </div>
          </div>

          <p className="line-clamp-3 text-xs leading-relaxed text-neutral-300">
            {ep.description || parentSeries?.description}
          </p>

          {/* Primary Play Fullscreen Landscape CTA */}
          <Link
            href={`/watch/player/${ep.videoId}`}
            onClick={() => {
              triggerMobilePlayFullscreen();
              closeMobileSheet();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-white py-2.5 text-sm font-bold text-black transition active:scale-[0.99]"
          >
            <Play className="h-4 w-4 fill-black" />
            {progress ? "Resume Fullscreen" : "Play Fullscreen"}
          </Link>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px]">
            <button
              type="button"
              onClick={() => toggleMyList("episode", ep.videoId)}
              className="flex flex-col items-center gap-1 rounded bg-white/5 py-2 text-neutral-200 hover:bg-white/10"
            >
              {saved ? (
                <Check className="h-4 w-4 text-white" />
              ) : (
                <Plus className="h-4 w-4 text-white" />
              )}
              <span>{saved ? "In My List" : "My List"}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWatched(ep.videoId)}
              className="flex flex-col items-center gap-1 rounded bg-white/5 py-2 text-neutral-200 hover:bg-white/10"
            >
              <Eye
                className={`h-4 w-4 ${watched ? "text-emerald-300" : "text-white"}`}
              />
              <span>{watched ? "Watched" : "Mark Watched"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                closeMobileSheet();
                openInfoModal(ep.seriesSlug, ep.videoId);
              }}
              className="flex flex-col items-center gap-1 rounded bg-white/5 py-2 text-neutral-200 hover:bg-white/10"
            >
              <Info className="h-4 w-4 text-white" />
              <span>All Episodes</span>
            </button>
          </div>

          <Link
            href={`/watch/series/${ep.seriesSlug}`}
            onClick={closeMobileSheet}
            className="flex items-center justify-center gap-1 pt-1 text-xs font-medium text-neutral-400 hover:text-white"
          >
            Open {ep.seriesTitle} Series Page
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
