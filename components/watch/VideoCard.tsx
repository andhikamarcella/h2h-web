"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Plus, Check, Info, X, Eye } from "lucide-react";
import type { WatchEpisode } from "@/lib/watch/catalog";
import { useWatch, type ContinueWatchingEntry } from "./WatchContext";
import {
  formatLastWatchedRelative,
  formatReleaseDate,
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
            3,
            Math.round((progress.currentTime / progress.durationSeconds) * 100),
          ),
        )
      : 0;

  const remainingLabel = progress
    ? formatRemainingTime(progress.currentTime, progress.durationSeconds)
    : "";
  const releaseLabel = formatReleaseDate(episode.publishedAt);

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
      className={`group relative w-[245px] shrink-0 transition-all duration-300 ease-out sm:w-[275px] lg:w-[298px] ${
        isHovered ? "z-30" : "z-10"
      }`}
    >
      <div
        className={`overflow-hidden rounded-[4px] bg-[#181818] transition-all duration-300 ease-out ${transformOrigin} ${
          isHovered
            ? "lg:-translate-y-2 lg:scale-[1.18] lg:shadow-[0_18px_40px_rgba(0,0,0,0.85)] lg:ring-1 lg:ring-white/20"
            : ""
        }`}
      >
        {/* 16:9 Thumbnail / Preview Surface */}
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          <Link
            href={`/watch/player/${episode.videoId}`}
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

          {/* Single active muted YouTube preview iframe on desktop hover */}
          {isPreviewActive && (
            <div className="pointer-events-none absolute inset-0 hidden bg-black lg:block">
              <iframe
                src={`https://www.youtube.com/embed/${episode.videoId}?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&iv_load_policy=3&disablekb=1`}
                title={`${episode.title} preview`}
                allow="autoplay; encrypted-media"
                className="h-full w-full scale-[1.06] border-0"
                tabIndex={-1}
              />
              <Link
                href={`/watch/player/${episode.videoId}`}
                className="pointer-events-auto absolute inset-0"
                aria-label={`Open player for ${episode.title}`}
              />
            </div>
          )}

          {/* Subtle gradient overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

          {/* Top-Left Watched Badge */}
          {watched && !onRemoveProgress && (
            <span className="pointer-events-none absolute top-2 left-2 rounded-sm bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-emerald-300 uppercase">
              Watched
            </span>
          )}

          {/* Bottom Episode Badge & Duration */}
          <div className="pointer-events-none absolute right-2 bottom-2 left-2 flex items-center justify-between gap-2 text-[11px] font-medium">
            {episode.episodeNumber !== undefined ? (
              <span className="rounded-sm bg-black/75 px-1.5 py-0.5 text-neutral-100">
                EP.{episode.episodeNumber}
              </span>
            ) : episode.collection ? (
              <span className="truncate rounded-sm bg-black/75 px-1.5 py-0.5 text-neutral-200">
                {episode.collection}
              </span>
            ) : (
              <span />
            )}
            <span className="rounded-sm bg-black/75 px-1.5 py-0.5 text-neutral-200 tabular-nums">
              {episode.duration}
            </span>
          </div>

          {/* Remove button (Continue Watching / History) */}
          {onRemoveProgress && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onRemoveProgress(episode.videoId);
              }}
              className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/75 text-neutral-200 opacity-100 transition hover:bg-white hover:text-black lg:opacity-0 lg:group-hover:opacity-100"
              title="Remove from row"
              aria-label={`Remove ${episode.title}`}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}

          {/* Continue Watching Red Progress Bar */}
          {progressPct > 0 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/25">
              <div
                className="h-full bg-[#e50914]"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}
        </div>

        {/* Metadata & Netflix Action Controls Drawer */}
        <div className="p-3">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5">
              <Link
                href={`/watch/player/${episode.videoId}`}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:bg-neutral-200"
                title={progress ? "Resume episode" : "Play episode"}
                aria-label={`Play ${episode.title}`}
              >
                <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
              </Link>
              <button
                type="button"
                onClick={() => toggleMyList("episode", episode.videoId)}
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                  inMyList
                    ? "border-white bg-white/15 text-white"
                    : "border-white/35 text-neutral-200 hover:border-white hover:text-white"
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
                className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                  watched
                    ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-300"
                    : "border-white/35 text-neutral-300 hover:border-white hover:text-white"
                }`}
                title={watched ? "Watched (click to clear)" : "Mark as Watched"}
                aria-label={
                  watched ? "Unmark watched" : "Mark as watched"
                }
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => openInfoModal(episode.seriesSlug, episode.videoId)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 text-neutral-200 transition hover:border-white hover:text-white"
              title="Series & Episode Details"
              aria-label={`More info about ${episode.title}`}
            >
              <Info className="h-3.5 w-3.5" />
            </button>
          </div>

          <Link
            href={`/watch/player/${episode.videoId}`}
            className="mt-2.5 block line-clamp-2 text-xs font-semibold leading-snug text-neutral-100 hover:underline sm:text-[13px]"
          >
            {episode.title}
          </Link>

          {/* Netflix Metadata Strip */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px] text-neutral-400">
            <span className="rounded border border-white/25 px-1 py-px text-[9px] font-semibold text-neutral-200">
              {parentSeries?.qualityTag ?? "HD"}
            </span>
            <span className="rounded border border-white/20 px-1 py-px text-[9px] text-neutral-300">
              {parentSeries?.maturityRating ?? "ALL"}
            </span>
            {showSeriesLabel && (
              <span className="font-medium text-neutral-300">
                {episode.seriesTitle}
              </span>
            )}
            {progress && (
              <span className="font-medium text-neutral-200">
                · {formatSecondsClock(progress.currentTime)} ({remainingLabel},{" "}
                {formatLastWatchedRelative(progress.updatedAt)})
              </span>
            )}
            {!progress && watchedAt && (
              <span className="font-medium text-emerald-300">
                · Watched {formatLastWatchedRelative(watchedAt)}
              </span>
            )}
            {!progress && !watchedAt && releaseLabel && (
              <span>· {releaseLabel}</span>
            )}
          </div>

          {/* Series Genres / Members Tags */}
          {(parentSeries || (episode.members && episode.members.length > 0)) && (
            <p className="mt-1 truncate text-[10px] text-neutral-500">
              {episode.members && episode.members.length > 0
                ? episode.members.join(" · ")
                : parentSeries?.genres.slice(0, 3).join(" · ")}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
