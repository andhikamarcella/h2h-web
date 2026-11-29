"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Plus, Check, ChevronDown, X, Eye } from "lucide-react";
import type { WatchEpisode } from "@/lib/watch/catalog";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { useWatch, type ContinueWatchingEntry } from "./WatchContext";
import {
  formatLastWatchedRelative,
  formatRemainingTime,
  formatSecondsClock,
} from "./watch-helpers";

interface VideoCardProps {
  episode: WatchEpisode;
  edgePosition?: "first" | "last" | "middle";
  progress?: ContinueWatchingEntry;
  watchedAt?: number;
  onRemoveProgress?: (videoId: string) => void;
  showSeriesLabel?: boolean;
}

export function VideoCard({
  episode,
  edgePosition = "middle",
  progress,
  watchedAt,
  onRemoveProgress,
  showSeriesLabel = true,
}: VideoCardProps) {
  const {
    getSeries,
    isInMyList,
    toggleMyList,
    isWatched,
    toggleWatched,
    openInfoModal,
    settings,
    activePreviewId,
    setActivePreviewId,
  } = useWatch();

  const [imgSrc, setImgSrc] = useState(episode.thumbnail);
  const [isHovered, setIsHovered] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);

  const parentSeries = getSeries(episode.seriesSlug);
  const inMyList = isInMyList("episode", episode.videoId);
  const watched = isWatched(episode.videoId);
  const isPreviewActive = activePreviewId === episode.videoId && isHovered;

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (!settings.hoverPreview) return;
    if (
      typeof window !== "undefined" &&
      (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        !window.matchMedia("(hover: hover)").matches)
    ) {
      return;
    }
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
    }
    hoverTimerRef.current = window.setTimeout(() => {
      setActivePreviewId(episode.videoId);
    }, 650);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (activePreviewId === episode.videoId) {
      setActivePreviewId(null);
    }
  };

  const progressPct =
    progress && progress.durationSeconds > 0
      ? Math.min(
          100,
          Math.max(
            4,
            Math.round((progress.currentTime / progress.durationSeconds) * 100),
          ),
        )
      : 0;

  const remainingLabel = progress
    ? formatRemainingTime(progress.currentTime, progress.durationSeconds)
    : "";

  const transformOrigin =
    edgePosition === "first"
      ? "lg:origin-left"
      : edgePosition === "last"
        ? "lg:origin-right"
        : "lg:origin-center";

  return (
    <article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group relative w-[205px] shrink-0 sm:w-[235px] lg:w-[258px] ${
        isHovered ? "z-30" : "z-10"
      }`}
    >
      <div
        className={`overflow-hidden rounded-[4px] bg-[#181818] transition-all duration-300 ease-out ${transformOrigin} ${
          isHovered
            ? "lg:-translate-y-4 lg:scale-[1.24] lg:shadow-[0_18px_42px_rgba(0,0,0,0.92)] lg:ring-1 lg:ring-white/20"
            : ""
        }`}
      >
        {/* 16:9 Compact Thumbnail / Preview Surface */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <Link
            href={`/watch/player/${episode.videoId}`}
            onClick={triggerMobilePlayFullscreen}
            className="block h-full w-full"
            aria-label={`Play ${episode.title}`}
          >
            <img
              src={imgSrc}
              alt={episode.title}
              loading="lazy"
              onError={() => {
                if (imgSrc !== episode.thumbnailFallback) {
                  setImgSrc(episode.thumbnailFallback);
                }
              }}
              className="h-full w-full object-cover"
            />
          </Link>

          {/* Muted YouTube preview on desktop hover */}
          {isPreviewActive && (
            <div className="pointer-events-none absolute inset-0 hidden bg-black lg:block">
              <iframe
                src={`https://www.youtube.com/embed/${episode.videoId}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&fs=0`}
                title={`${episode.title} preview`}
                allow="autoplay; encrypted-media"
                className="h-full w-full scale-[1.08] border-0"
                tabIndex={-1}
              />
              <Link
                href={`/watch/player/${episode.videoId}`}
                className="pointer-events-auto absolute inset-0"
                aria-label={`Open player for ${episode.title}`}
              />
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

          {/* Watched Badge */}
          {watched && !onRemoveProgress && (
            <span className="pointer-events-none absolute top-1.5 left-1.5 rounded-xs bg-black/75 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-emerald-300 uppercase">
              Watched
            </span>
          )}

          {/* Compact overlaid title & EP label when not hovering on desktop */}
          <div className="pointer-events-none absolute right-2 bottom-2 left-2 flex items-end justify-between gap-2 lg:group-hover:opacity-0">
            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold text-neutral-300">
                {episode.episodeNumber !== undefined
                  ? `EP.${episode.episodeNumber}`
                  : (episode.collection ?? episode.seriesTitle)}
                {progress
                  ? ` · ${formatSecondsClock(progress.currentTime)}`
                  : ""}
              </p>
              <p className="truncate text-xs font-semibold text-white">
                {episode.title}
              </p>
            </div>
            <span className="shrink-0 rounded-xs bg-black/75 px-1 py-0.5 text-[10px] font-medium text-neutral-200 tabular-nums">
              {episode.duration}
            </span>
          </div>

          {/* Remove button (Continue Watching / Watch Again) */}
          {onRemoveProgress && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemoveProgress(episode.videoId);
              }}
              className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-neutral-200 opacity-100 transition hover:bg-white hover:text-black lg:opacity-0 lg:group-hover:opacity-100"
              title="Remove from row"
              aria-label={`Remove ${episode.title}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Red Progress Bar */}
          {progressPct > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-white/30">
              <div
                className="h-full bg-[#e50914]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Netflix Hover Drawer (compact visible on mobile, reveal-on-hover on desktop) */}
        <div className="px-2.5 py-2 lg:hidden lg:group-hover:block lg:p-3">
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/watch/player/${episode.videoId}`}
                onClick={triggerMobilePlayFullscreen}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black transition hover:bg-neutral-200"
                title={progress ? "Resume episode" : "Play episode"}
                aria-label={`Play ${episode.title}`}
              >
                <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
              </Link>
              <button
                type="button"
                onClick={() => toggleMyList("episode", episode.videoId)}
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                  inMyList
                    ? "border-white bg-white/15 text-white"
                    : "border-white/40 text-neutral-200 hover:border-white hover:text-white"
                }`}
                title={inMyList ? "Remove from My List" : "Add to My List"}
                aria-label={
                  inMyList ? "Remove from My List" : "Add to My List"
                }
              >
                {inMyList ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => toggleWatched(episode.videoId)}
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                  watched
                    ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-300"
                    : "border-white/40 text-neutral-300 hover:border-white hover:text-white"
                }`}
                title={watched ? "Watched" : "Mark as Watched"}
                aria-label={watched ? "Unmark watched" : "Mark as watched"}
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => openInfoModal(episode.seriesSlug, episode.videoId)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/40 text-neutral-200 transition hover:border-white hover:text-white"
              title="Series & Episode Details"
              aria-label={`More info about ${episode.title}`}
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          </div>

          <Link
            href={`/watch/player/${episode.videoId}`}
            className="mt-2 hidden line-clamp-2 text-[11px] font-semibold leading-snug text-neutral-100 hover:underline lg:block"
          >
            {episode.title}
          </Link>

          <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-neutral-400">
            <span className="rounded-xs border border-white/25 px-1 text-[9px] font-semibold text-neutral-200">
              {parentSeries?.qualityTag ?? "HD"}
            </span>
            <span>{episode.duration}</span>
            {showSeriesLabel && (
              <span className="truncate font-medium text-neutral-300">
                · {episode.seriesTitle}
              </span>
            )}
            {progress && (
              <span className="text-neutral-200">
                · {remainingLabel} ({formatLastWatchedRelative(progress.updatedAt)})
              </span>
            )}
            {!progress && watchedAt && (
              <span className="text-emerald-300">
                · {formatLastWatchedRelative(watchedAt)}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
