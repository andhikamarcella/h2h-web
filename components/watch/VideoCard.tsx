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
    openMobileSheet,
    setHoverPreview,
    setActivePreviewId,
  } = useWatch();

  const cardRef = useRef<HTMLElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const [imgSrc, setImgSrc] = useState(episode.thumbnail);

  const parentSeries = getSeries(episode.seriesSlug);
  const inMyList = isInMyList("episode", episode.videoId);
  const watched = isWatched(episode.videoId);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  const handleMouseEnter = () => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover)").matches ||
      window.innerWidth < 1024
    ) {
      return;
    }

    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
    }

    hoverTimerRef.current = window.setTimeout(() => {
      const el = cardRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setActivePreviewId(episode.videoId);
      setHoverPreview({
        episode,
        rect: {
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height,
        },
        progress,
        watchedAt,
      });
    }, 340);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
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

  return (
    <article
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative w-[205px] shrink-0 transition-transform duration-200 hover:z-20 sm:w-[235px] lg:w-[258px]"
    >
      <div className="overflow-hidden rounded-[4px] bg-[#181818] ring-1 ring-white/10 transition duration-200 group-hover:shadow-[0_12px_30px_rgba(0,0,0,0.8)] group-hover:ring-white/35">
        {/* 16:9 Compact Thumbnail */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          {/* Desktop navigates directly to player; mobile/touch opens quick preview sheet on poster tap */}
          <Link
            href={`/watch/player/${episode.videoId}`}
            onClick={(e) => {
              if (
                typeof window !== "undefined" &&
                (window.innerWidth < 1024 ||
                  window.matchMedia("(pointer: coarse)").matches)
              ) {
                e.preventDefault();
                openMobileSheet(episode);
                return;
              }
              triggerMobilePlayFullscreen();
            }}
            className="block h-full w-full"
            aria-label={`Preview or play ${episode.title}`}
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
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
          </Link>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />

          {/* Watched Badge */}
          {watched && !onRemoveProgress && (
            <span className="pointer-events-none absolute top-1.5 left-1.5 rounded-xs bg-black/75 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-emerald-300 uppercase">
              Watched
            </span>
          )}

          {/* Compact overlaid title & EP label */}
          <div className="pointer-events-none absolute right-2 bottom-2 left-2 flex items-end justify-between gap-2">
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
              className="absolute top-1 right-1 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/80 text-neutral-100 opacity-100 ring-1 ring-white/25 touch-manipulation transition hover:bg-white hover:text-black active:scale-90 lg:h-7 lg:w-7 lg:opacity-0 lg:group-hover:opacity-100"
              title="Remove from row"
              aria-label={`Remove ${episode.title}`}
            >
              <X className="h-4 w-4 lg:h-3.5 lg:w-3.5" />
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

        {/* Compact Mobile Controls Row (touch devices don't hover; desktop gets floating HoverPreviewPortal) */}
        <div className="px-2.5 py-2 lg:hidden">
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

          <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-neutral-400">
            <span className="rounded-xs border border-white/25 px-1 text-[9px] font-semibold text-neutral-200">
              {parentSeries?.qualityTag ?? "HD"}
            </span>
            {showSeriesLabel && (
              <span className="truncate font-medium text-neutral-300">
                {episode.seriesTitle}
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
