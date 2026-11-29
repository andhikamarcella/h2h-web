"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Eye,
  Play,
  Plus,
  Volume2,
  VolumeX,
} from "lucide-react";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { useWatch } from "./WatchContext";
import {
  formatLastWatchedRelative,
  formatRemainingTime,
} from "./watch-helpers";

export function HoverPreviewPortal() {
  const {
    hoverPreview,
    setHoverPreview,
    setActivePreviewId,
    getSeries,
    isInMyList,
    toggleMyList,
    isWatched,
    toggleWatched,
    openInfoModal,
    settings,
  } = useWatch();

  const [muted, setMuted] = useState(true);
  const [viewportWidth, setViewportWidth] = useState(1280);

  // Close hover popup cleanly on scroll or resize.
  useEffect(() => {
    const syncViewport = () => setViewportWidth(window.innerWidth);
    syncViewport();
    const dismiss = () => {
      setHoverPreview(null);
      setActivePreviewId(null);
    };
    window.addEventListener("scroll", dismiss, { passive: true });
    window.addEventListener("resize", syncViewport);
    return () => {
      window.removeEventListener("scroll", dismiss);
      window.removeEventListener("resize", syncViewport);
    };
  }, [setHoverPreview, setActivePreviewId]);

  if (!hoverPreview) return null;

  const { episode, rect, progress, watchedAt } = hoverPreview;
  const parentSeries = getSeries(episode.seriesSlug);
  const inMyList = isInMyList("episode", episode.videoId);
  const watched = isWatched(episode.videoId);

  const popupWidth = Math.min(340, Math.max(296, Math.round(rect.width * 1.32)));
  const rawLeft = rect.left + rect.width / 2 - popupWidth / 2;
  const clampedLeft = Math.max(
    16,
    Math.min(viewportWidth - popupWidth - 16, rawLeft),
  );
  const topPos = Math.max(76, rect.top - 36);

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
    <div
      style={{
        position: "fixed",
        top: `${topPos}px`,
        left: `${clampedLeft}px`,
        width: `${popupWidth}px`,
      }}
      onMouseLeave={() => {
        setHoverPreview(null);
        setActivePreviewId(null);
        setMuted(true);
      }}
      className="heartflix-pop-in z-50 hidden overflow-hidden rounded-md bg-[#181818] shadow-[0_22px_50px_rgba(0,0,0,0.92)] ring-1 ring-white/20 lg:block"
      role="dialog"
      aria-label={`Quick preview for ${episode.title}`}
    >
      {/* 16:9 Live Preview Area */}
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <img
          src={episode.thumbnail}
          onError={(e) => {
            if (e.currentTarget.src !== episode.thumbnailFallback) {
              e.currentTarget.src = episode.thumbnailFallback;
            }
          }}
          alt={episode.title}
          className="h-full w-full object-cover"
        />

        {settings.hoverPreview && (
          <iframe
            src={`https://www.youtube.com/embed/${episode.videoId}?autoplay=1&mute=${muted ? 1 : 0}&controls=0&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&fs=0&start=${progress && progress.currentTime > 5 ? Math.floor(progress.currentTime) : 10}`}
            title={`${episode.title} preview`}
            allow="autoplay; encrypted-media"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.08] border-0"
            tabIndex={-1}
          />
        )}

        <Link
          href={`/watch/player/${episode.videoId}`}
          onClick={() => {
            triggerMobilePlayFullscreen();
            setHoverPreview(null);
          }}
          className="absolute inset-0 z-10"
          aria-label={`Open full player for ${episode.title}`}
        />

        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#181818] via-transparent to-black/20" />

        {settings.hoverPreview && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setMuted((m) => !m);
            }}
            className="absolute right-2.5 bottom-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/60 text-white backdrop-blur-xs transition hover:border-white hover:bg-black/85"
            aria-label={muted ? "Unmute preview" : "Mute preview"}
            title={muted ? "Unmute preview" : "Mute preview"}
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" />
            )}
          </button>
        )}

        {progressPct > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/25">
            <div
              className="h-full bg-[#e50914]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </div>

      {/* Netflix Mini-Modal Action & Metadata Drawer */}
      <div className="p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link
              href={`/watch/player/${episode.videoId}`}
              onClick={() => setHoverPreview(null)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:bg-neutral-200"
              title="Play"
              aria-label={`Play ${episode.title}`}
            >
              <Play className="ml-0.5 h-4 w-4 fill-black" />
            </Link>
            <button
              type="button"
              onClick={() => toggleMyList("episode", episode.videoId)}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                inMyList
                  ? "border-white bg-white/15 text-white"
                  : "border-white/45 text-neutral-200 hover:border-white hover:text-white"
              }`}
              title={inMyList ? "Remove from My List" : "Add to My List"}
              aria-label={inMyList ? "Remove from My List" : "Add to My List"}
            >
              {inMyList ? (
                <Check className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => toggleWatched(episode.videoId)}
              className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                watched
                  ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-300"
                  : "border-white/45 text-neutral-300 hover:border-white hover:text-white"
              }`}
              title={watched ? "Watched" : "Mark Watched"}
              aria-label={watched ? "Unmark watched" : "Mark watched"}
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => openInfoModal(episode.seriesSlug, episode.videoId)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/45 text-neutral-200 transition hover:border-white hover:text-white"
            title="Episodes & Details"
            aria-label={`More info for ${episode.title}`}
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>

        <Link
          href={`/watch/player/${episode.videoId}`}
          onClick={() => setHoverPreview(null)}
          className="mt-2.5 block line-clamp-2 text-xs font-semibold leading-snug text-white hover:underline"
        >
          {episode.episodeNumber !== undefined
            ? `EP.${episode.episodeNumber} · `
            : ""}
          {episode.title}
        </Link>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-300">
          <span className="rounded-xs border border-white/30 px-1 text-[9px] font-semibold text-white">
            {parentSeries?.maturityRating ?? "ALL"}
          </span>
          <span className="rounded-xs border border-white/25 px-1 text-[9px] font-semibold text-neutral-200">
            {parentSeries?.qualityTag ?? "HD"}
          </span>
          <span>{episode.duration}</span>
          {progress && (
            <span className="font-medium text-white">
              · {formatRemainingTime(progress.currentTime, progress.durationSeconds)} (
              {formatLastWatchedRelative(progress.updatedAt)})
            </span>
          )}
          {!progress && watchedAt && (
            <span className="text-emerald-300">
              · Watched {formatLastWatchedRelative(watchedAt)}
            </span>
          )}
        </div>

        {parentSeries && (
          <p className="mt-1.5 truncate text-[11px] text-neutral-400">
            {parentSeries.genres.join(" · ")}
          </p>
        )}
      </div>
    </div>
  );
}
