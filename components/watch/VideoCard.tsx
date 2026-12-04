"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, X } from "lucide-react";
import type { WatchEpisode } from "@/lib/watch/catalog";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { HeartflixRibbon } from "./HeartflixLogo";
import { useWatch, type ContinueWatchingEntry } from "./WatchContext";
import { formatSecondsClock } from "./watch-helpers";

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
    isWatched,
    openMobileSheet,
    setHoverPreview,
    setActivePreviewId,
  } = useWatch();

  const cardRef = useRef<HTMLElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const touchHoldRef = useRef<{
    timer: number | null;
    x: number;
    y: number;
    fired: boolean;
  }>({ timer: null, x: 0, y: 0, fired: false });
  const [imgSrc, setImgSrc] = useState(episode.thumbnail);

  const watched = isWatched(episode.videoId);

  const cancelTouchHold = () => {
    if (touchHoldRef.current.timer !== null) {
      window.clearTimeout(touchHoldRef.current.timer);
      touchHoldRef.current.timer = null;
    }
  };

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
      cancelTouchHold();
    };
  }, []);

  const triggerFloatingPreview = () => {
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
  };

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

    hoverTimerRef.current = window.setTimeout(triggerFloatingPreview, 340);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    cancelTouchHold();
    touchHoldRef.current = {
      timer: window.setTimeout(() => {
        touchHoldRef.current.fired = true;
        triggerFloatingPreview();
      }, 240),
      x: t.clientX,
      y: t.clientY,
      fired: false,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    if (
      Math.abs(t.clientX - touchHoldRef.current.x) > 8 ||
      Math.abs(t.clientY - touchHoldRef.current.y) > 8
    ) {
      cancelTouchHold();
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

  return (
    <article
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={cancelTouchHold}
      onTouchCancel={cancelTouchHold}
      className="group relative w-[164px] shrink-0 transition-transform duration-200 hover:z-20 sm:w-[218px] lg:w-[252px]"
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-[4px] bg-[#181818] transition duration-200 group-hover:ring-1 group-hover:ring-white/40">
        {/* Desktop goes straight to player; quick touch tap opens MobilePreviewSheet; touch-hold opens floating HoverPreviewPortal */}
        <Link
          href={`/watch/player/${episode.videoId}`}
          onClick={(e) => {
            if (touchHoldRef.current.fired) {
              e.preventDefault();
              touchHoldRef.current.fired = false;
              return;
            }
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
            draggable={false}
            loading="lazy"
            decoding="async"
            onError={() => {
              if (imgSrc !== episode.thumbnailFallback) {
                setImgSrc(episode.thumbnailFallback);
              }
            }}
            className="pointer-events-none h-full w-full object-cover select-none"
          />
        </Link>

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/10 to-transparent" />

        {/* Subtle Top-Left Netflix Original 'H' Ribbon */}
        <span className="pointer-events-none absolute top-1.5 left-1.5">
          <HeartflixRibbon className="h-3.5 w-auto" />
        </span>

        {/* Watched pill only when completed and not in remove row */}
        {watched && !onRemoveProgress && (
          <span className="pointer-events-none absolute top-1.5 right-1.5 rounded-xs bg-black/75 px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-emerald-300 uppercase">
            Watched
          </span>
        )}

        {/* Center Play Circle for Continue Watching */}
        {progress && (
          <Link
            href={`/watch/player/${episode.videoId}`}
            onClick={(e) => {
              e.stopPropagation();
              triggerMobilePlayFullscreen();
            }}
            className="absolute top-1/2 left-1/2 z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-black/65 text-white transition hover:scale-110 hover:bg-black/85"
            aria-label={`Resume ${episode.title}`}
          >
            <Play className="ml-0.5 h-4 w-4 fill-white" />
          </Link>
        )}

        {/* Clean Lower-Third Label */}
        <div className="pointer-events-none absolute right-2 bottom-2 left-2 flex items-end justify-between gap-1.5">
          <div className="min-w-0">
            <p className="truncate text-[9px] font-semibold tracking-wide text-neutral-300 uppercase">
              {episode.episodeNumber !== undefined
                ? `EP.${episode.episodeNumber}`
                : showSeriesLabel
                  ? episode.seriesTitle
                  : (episode.collection ?? episode.seriesTitle)}
              {progress ? ` · ${formatSecondsClock(progress.currentTime)}` : ""}
            </p>
            <p className="truncate text-[11px] font-semibold text-white sm:text-xs">
              {episode.title}
            </p>
          </div>
          {episode.duration && (
            <span className="hidden shrink-0 rounded-xs bg-black/70 px-1 py-0.5 text-[9px] font-medium text-neutral-300 tabular-nums sm:inline">
              {episode.duration}
            </span>
          )}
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
            className="absolute top-1 right-1 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-black/80 text-neutral-100 opacity-100 ring-1 ring-white/25 touch-manipulation transition hover:bg-white hover:text-black active:scale-90 lg:opacity-0 lg:group-hover:opacity-100"
            title="Remove from row"
            aria-label={`Remove ${episode.title}`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Authentic Netflix Red Progress Bar */}
        {progressPct > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] bg-[#5b5b5b]">
            <div
              className="h-full bg-[#e50914]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>
    </article>
  );
}
