"use client";

import React, { useEffect, useRef, useState } from "react";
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
import {
  ensureYouTubeIframeAPI,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
import { pickRandomPreviewStart } from "@/lib/watch/hero-trailers";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { getWatchCastMember } from "@/lib/watch/cast";
import { useWatch } from "./WatchContext";
import { NetflixRateButton, RatingScoreBadge } from "./NetflixRateButton";
import { useRatings } from "./RatingsContext";
import { useNetflixCaptions } from "./useNetflixCaptions";
import {
  H2HVideoCornerBadge,
  NetflixSubtitleOverlay,
} from "./NetflixSubtitleOverlay";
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
    openCastModal,
    settings,
    effectiveEcoMode,
    hydrated,
  } = useWatch();
  const { getSummary } = useRatings();

  const [muted, setMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [sheetCurrentTime, setSheetCurrentTime] = useState(0);
  const sheetVideoRef = useRef<HTMLDivElement | null>(null);
  const ytRef = useRef<YTPlayerInstance | null>(null);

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

  const sheetVideoId = mobileSheetEpisode?.videoId;
  const sheetDuration = mobileSheetEpisode?.durationSeconds ?? 0;
  const savedProgress = sheetVideoId
    ? getProgressForVideo(sheetVideoId)
    : undefined;
  const savedSheetTime = savedProgress?.currentTime;
  const [startAt, setStartAt] = useState(14);

  useEffect(() => {
    if (!sheetVideoId) return;
    const t = window.setTimeout(() => {
      setStartAt(pickRandomPreviewStart(sheetDuration, savedSheetTime));
      setSheetCurrentTime(0);
    }, 0);
    return () => window.clearTimeout(t);
  }, [sheetVideoId, sheetDuration, savedSheetTime]);

  const sheetCaptionsEnabled =
    hydrated && settings.captionLang !== "off" && Boolean(sheetVideoId);
  const {
    activeLines: sheetCaptionLines,
    syncPlayerCaptionEngine: syncSheetCaptions,
  } = useNetflixCaptions({
    videoId: sheetVideoId,
    captionLang: settings.captionLang || "auto",
    enabled: sheetCaptionsEnabled,
    currentTimeSeconds: sheetCurrentTime,
  });

  const syncSheetCaptionsRef = useRef(syncSheetCaptions);
  useEffect(() => {
    syncSheetCaptionsRef.current = syncSheetCaptions;
    if (videoReady && ytRef.current) {
      syncSheetCaptions(ytRef.current);
    }
  }, [videoReady, syncSheetCaptions]);

  useEffect(() => {
    if (!videoReady || !sheetCaptionsEnabled) return;
    const poll = window.setInterval(() => {
      if (document.hidden) return;
      const player = ytRef.current;
      if (!player) return;
      try {
        setSheetCurrentTime(player.getCurrentTime?.() ?? 0);
      } catch {
        // Ignore poll error.
      }
    }, 400);
    return () => window.clearInterval(poll);
  }, [videoReady, sheetCaptionsEnabled, sheetVideoId]);

  // Mount muted YouTube preview inside sheet (skipped in Low-RAM Eco Mode).
  useEffect(() => {
    if (!sheetVideoId || effectiveEcoMode) return;
    let cancelled = false;
    const host = sheetVideoRef.current;
    if (!host) return;

    const resetTimer = window.setTimeout(() => {
      setVideoReady(false);
      setMuted(true);
    }, 0);
    const node = document.createElement("div");
    node.className = "h-full w-full";
    host.replaceChildren(node);

    const origin =
      typeof window !== "undefined" ? window.location.origin : "";

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(node, {
          videoId: sheetVideoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            start: startAt,
            enablejsapi: 1,
            cc_load_policy: 0,
            origin,
          },
          events: {
            onReady: (evt) => {
              if (cancelled) {
                evt.target.destroy();
                return;
              }
              ytRef.current = evt.target;
              evt.target.mute();
              syncSheetCaptionsRef.current(evt.target);
              evt.target.playVideo();
            },
            onApiChange: (evt) => {
              syncSheetCaptionsRef.current(evt.target);
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                syncSheetCaptionsRef.current(evt.target);
                window.setTimeout(() => {
                  if (!cancelled) setVideoReady(true);
                }, 450);
              }
            },
          },
        });
        ytRef.current = player;
      })
      .catch(() => {
        setVideoReady(false);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(resetTimer);
      if (ytRef.current) {
        try {
          ytRef.current.destroy();
        } catch {
          // Ignore destroy error.
        }
        ytRef.current = null;
      }
      host.replaceChildren();
    };
  }, [sheetVideoId, startAt]);

  if (!mobileSheetEpisode) return null;

  const ep = mobileSheetEpisode;
  const parentSeries = getSeries(ep.seriesSlug);
  const progress = getProgressForVideo(ep.videoId);
  const saved = isInMyList("episode", ep.videoId);
  const watched = isWatched(ep.videoId);
  const castToDisplay =
    ep.members && ep.members.length > 0 ? ep.members : (parentSeries?.cast ?? []);

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    const player = ytRef.current;
    if (!player) return;
    try {
      if (nextMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(75);
      }
    } catch {
      // Ignore mute error.
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/82 lg:hidden"
      onClick={closeMobileSheet}
      role="dialog"
      aria-modal="true"
      aria-label={`${ep.title} quick preview`}
    >
      <div
        className="heartflix-sheet-up relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-[#181818] text-neutral-100 shadow-2xl ring-1 ring-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drag Bar + Large Touch-Friendly X Button */}
        <div className="sticky top-0 z-40 flex items-center justify-center bg-[#181818]/90 py-2.5 backdrop-blur-xs">
          <span className="h-1 w-10 rounded-full bg-white/35" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeMobileSheet();
            }}
            className="absolute top-2 right-2.5 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-black/80 text-white ring-1 ring-white/30 touch-manipulation transition active:scale-90"
            aria-label="Close preview sheet"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Muted Preview Header (YouTube UI cropped & masked) */}
        <div className="relative isolate aspect-video w-full overflow-hidden bg-black">
          <img
            src={ep.thumbnailFallback}
            alt={ep.title}
            draggable={false}
            className="pointer-events-none relative z-0 h-full w-full object-cover select-none"
          />
          <div
            ref={sheetVideoRef}
            className={`pointer-events-none absolute inset-0 z-0 h-full w-full transition-opacity duration-500 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />
          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#181818] via-transparent to-black/25" />

          {videoReady && sheetCaptionsEnabled && (
            <NetflixSubtitleOverlay
              lines={sheetCaptionLines}
              size="compact"
              className="absolute inset-x-12 bottom-3 z-20"
            />
          )}

          <button
            type="button"
            onClick={toggleMute}
            className="absolute right-3 bottom-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/70 text-white touch-manipulation active:scale-90"
            aria-label={muted ? "Unmute preview" : "Mute preview"}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
          <H2HVideoCornerBadge compact className="top-3 left-3" />
        </div>

        {/* Metadata, Cast & Actions */}
        <div className="space-y-3 px-4 pt-2 pb-6">
          <div>
            <p className="text-[11px] font-bold tracking-wider text-[#e50914] uppercase">
              {ep.seriesTitle}
              {ep.episodeNumber !== undefined ? ` · EP.${ep.episodeNumber}` : ""}
            </p>
            <h2 className="mt-0.5 text-base font-bold leading-snug text-white">
              {ep.title}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-300">
              <RatingScoreBadge summary={getSummary(`video:${ep.videoId}`)} compact />
              <span>{parentSeries?.releaseYear ?? "2025"}</span>
              <span className="rounded-xs border border-white/30 px-1 text-[9px] font-bold text-white">
                {parentSeries?.maturityRating ?? "ALL"}
              </span>
              <span>{ep.duration}</span>
              <span className="rounded-xs border border-white/25 px-1 text-[9px] font-bold text-neutral-200">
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

          {/* Cast Members Pills */}
          {castToDisplay.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
                Cast:
              </span>
              {castToDisplay.map((name) => {
                const cast = getWatchCastMember(name);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => openCastModal(name)}
                    className="inline-flex items-center gap-1 rounded-xs bg-white/10 px-2 py-1 text-[10px] font-bold text-neutral-100 touch-manipulation active:scale-95"
                  >
                    {cast?.emoji && <span>{cast.emoji}</span>}
                    <span>{name}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Primary Play Fullscreen Landscape CTA */}
          <Link
            href={`/watch/player/${ep.videoId}`}
            onClick={() => {
              triggerMobilePlayFullscreen();
              closeMobileSheet();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-white py-3 text-sm font-bold text-black transition active:scale-[0.98]"
          >
            <Play className="h-4 w-4 fill-black" />
            {progress ? "Resume Fullscreen" : "Play Fullscreen"}
          </Link>

          <div className="grid grid-cols-4 gap-2 pt-1 text-center text-[11px]">
            <button
              type="button"
              onClick={() => toggleMyList("episode", ep.videoId)}
              className="flex flex-col items-center gap-1 rounded bg-white/5 py-2.5 text-neutral-200 touch-manipulation hover:bg-white/10 active:scale-95"
            >
              {saved ? (
                <Check className="h-4 w-4 text-white" />
              ) : (
                <Plus className="h-4 w-4 text-white" />
              )}
              <span>{saved ? "In My List" : "My List"}</span>
            </button>

            <div className="flex flex-col items-center justify-center gap-1 rounded bg-white/5 py-2 text-neutral-200">
              <NetflixRateButton
                targetKey={`video:${ep.videoId}`}
                variant="circle"
                sizeClassName="h-7 w-7"
                align="center"
              />
              <span>Rate</span>
            </div>

            <button
              type="button"
              onClick={() => toggleWatched(ep.videoId)}
              className="flex flex-col items-center gap-1 rounded bg-white/5 py-2.5 text-neutral-200 touch-manipulation hover:bg-white/10 active:scale-95"
            >
              <Eye
                className={`h-4 w-4 ${watched ? "text-emerald-300" : "text-white"}`}
              />
              <span>{watched ? "Watched" : "Watched"}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                closeMobileSheet();
                openInfoModal(ep.seriesSlug, ep.videoId);
              }}
              className="flex flex-col items-center gap-1 rounded bg-white/5 py-2.5 text-neutral-200 touch-manipulation hover:bg-white/10 active:scale-95"
            >
              <Info className="h-4 w-4 text-white" />
              <span>Episodes</span>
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
