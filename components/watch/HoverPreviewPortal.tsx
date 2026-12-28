"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronDown,
  Eye,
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
    openCastModal,
    reactionsByVideo,
    hasReacted,
    addReaction,
    settings,
    effectiveEcoMode,
    hydrated,
  } = useWatch();
  const { getSummary } = useRatings();

  const [muted, setMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [previewCurrentTime, setPreviewCurrentTime] = useState(0);
  const [viewport, setViewport] = useState({ width: 1280, height: 800 });
  const previewHostRef = useRef<HTMLDivElement | null>(null);
  const ytRef = useRef<YTPlayerInstance | null>(null);
  const openedAtRef = useRef<number>(0);

  useEffect(() => {
    if (hoverPreview) {
      openedAtRef.current = Date.now();
    }
  }, [hoverPreview]);

  useEffect(() => {
    const syncViewport = () =>
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    syncViewport();
    const dismissOnDesktopScroll = () => {
      // Only auto-dismiss on desktop scroll; keep mobile preview open until user closes it
      if (window.innerWidth >= 1024 && window.matchMedia("(hover: hover)").matches) {
        setHoverPreview(null);
        setActivePreviewId(null);
      }
    };
    window.addEventListener("scroll", dismissOnDesktopScroll, { passive: true });
    window.addEventListener("resize", syncViewport);
    return () => {
      window.removeEventListener("scroll", dismissOnDesktopScroll);
      window.removeEventListener("resize", syncViewport);
    };
  }, [setHoverPreview, setActivePreviewId]);

  const activeVideoId = hoverPreview?.episode.videoId;
  const activeDuration = hoverPreview?.episode.durationSeconds ?? 0;
  const savedTime = hoverPreview?.progress?.currentTime;
  const [startAt, setStartAt] = useState(14);

  useEffect(() => {
    if (!activeVideoId || !settings.hoverPreview) return;
    const t = window.setTimeout(() => {
      setStartAt(pickRandomPreviewStart(activeDuration, savedTime));
      setPreviewCurrentTime(0);
    }, 0);
    return () => window.clearTimeout(t);
  }, [activeVideoId, activeDuration, savedTime, settings.hoverPreview]);

  const hoverCaptionsEnabled =
    hydrated && settings.hoverPreview && settings.captionLang !== "off" && Boolean(activeVideoId);
  const {
    activeLines: hoverCaptionLines,
    syncPlayerCaptionEngine: syncHoverCaptions,
  } = useNetflixCaptions({
    videoId: activeVideoId,
    captionLang: settings.captionLang || "auto",
    enabled: hoverCaptionsEnabled,
    currentTimeSeconds: previewCurrentTime,
  });

  const syncHoverCaptionsRef = useRef(syncHoverCaptions);
  useEffect(() => {
    syncHoverCaptionsRef.current = syncHoverCaptions;
    if (videoReady && ytRef.current) {
      syncHoverCaptions(ytRef.current);
    }
  }, [videoReady, syncHoverCaptions]);

  useEffect(() => {
    if (!videoReady || !hoverCaptionsEnabled) return;
    const poll = window.setInterval(() => {
      if (document.hidden) return;
      const player = ytRef.current;
      if (!player) return;
      try {
        setPreviewCurrentTime(player.getCurrentTime?.() ?? 0);
      } catch {
        // Ignore poll error.
      }
    }, 420);
    return () => window.clearInterval(poll);
  }, [videoReady, hoverCaptionsEnabled, activeVideoId]);

  // Mount muted YouTube preview and keep thumbnail visible until video frame actually starts (skipped in Eco Mode to save RAM).
  useEffect(() => {
    if (!activeVideoId || !settings.hoverPreview || effectiveEcoMode) return;
    let cancelled = false;
    const host = previewHostRef.current;
    if (!host) return;

    const resetTimer = window.setTimeout(() => setVideoReady(false), 0);
    const node = document.createElement("div");
    node.className = "h-full w-full";
    host.replaceChildren(node);

    const origin =
      typeof window !== "undefined" ? window.location.origin : "";

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(node, {
          videoId: activeVideoId,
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
              syncHoverCaptionsRef.current(evt.target);
              evt.target.playVideo();
            },
            onApiChange: (evt) => {
              syncHoverCaptionsRef.current(evt.target);
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                syncHoverCaptionsRef.current(evt.target);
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
  }, [activeVideoId, settings.hoverPreview, startAt]);

  if (!hoverPreview) return null;

  const { episode, rect, progress, watchedAt } = hoverPreview;
  const parentSeries = getSeries(episode.seriesSlug);
  const inMyList = isInMyList("episode", episode.videoId);
  const watched = isWatched(episode.videoId);

  const isMobileViewport = viewport.width < 640;
  const popupWidth = isMobileViewport
    ? Math.min(344, Math.max(260, viewport.width - 28))
    : Math.min(344, Math.max(280, Math.min(viewport.width - 24, Math.round(rect.width * 1.32))));
  const rawLeft = isMobileViewport
    ? Math.round((viewport.width - popupWidth) / 2)
    : rect.left + rect.width / 2 - popupWidth / 2;
  const clampedLeft = Math.max(
    12,
    Math.min(viewport.width - popupWidth - 12, rawLeft),
  );
  const estimatedHeight = 320;
  const maxTop = Math.max(70, viewport.height - estimatedHeight - 68);
  const topPos = Math.max(68, Math.min(maxTop, rect.top - 40));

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

  const togglePreviewMute = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const player = ytRef.current;
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (!player) return;
    try {
      if (nextMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(70);
      }
    } catch {
      // Ignore mute error.
    }
  };

  const closePreview = () => {
    setHoverPreview(null);
    setActivePreviewId(null);
    setMuted(true);
    setVideoReady(false);
  };

  const handleBackdropClick = () => {
    if (Date.now() - openedAtRef.current < 380) return;
    closePreview();
  };

  const handleDesktopMouseLeave = () => {
    if (
      typeof window === "undefined" ||
      window.innerWidth < 1024 ||
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }
    closePreview();
  };

  return (
    <>
      {/* Touch tap-outside backdrop on mobile & tablet */}
      <div
        onClick={handleBackdropClick}
        className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        aria-hidden="true"
      />

      <div
        style={{
          position: "fixed",
          top: `${topPos}px`,
          left: `${clampedLeft}px`,
          width: `${popupWidth}px`,
        }}
        onMouseLeave={handleDesktopMouseLeave}
        className="heartflix-pop-in isolate z-50 overflow-hidden rounded-[6px] bg-[#181818] shadow-[0_22px_52px_rgba(0,0,0,0.94)] ring-1 ring-white/20"
        role="dialog"
        aria-label={`Quick preview for ${episode.title}`}
      >
        {/* 16:9 Live Preview Area (YouTube HUD cropped & masked cleanly) */}
        <div className="relative isolate aspect-video w-full overflow-hidden bg-black">
          <img
            src={episode.thumbnail}
            draggable={false}
            onError={(e) => {
              if (e.currentTarget.src !== episode.thumbnailFallback) {
                e.currentTarget.src = episode.thumbnailFallback;
              }
            }}
            alt={episode.title}
            className="pointer-events-none relative z-0 h-full w-full object-cover select-none"
          />

          <div
            ref={previewHostRef}
            className={`pointer-events-none absolute inset-0 z-0 h-full w-full transition-opacity duration-500 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />

          <Link
            href={`/watch/player/${episode.videoId}`}
            onClick={(e) => {
              if (Date.now() - openedAtRef.current < 380) {
                e.preventDefault();
                return;
              }
              triggerMobilePlayFullscreen();
              setHoverPreview(null);
            }}
            className="absolute inset-0 z-10"
            aria-label={`Open full player for ${episode.title}`}
          />

          <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#181818] via-transparent to-black/25" />
          <H2HVideoCornerBadge compact className="top-2 right-2" />

          {videoReady && hoverCaptionsEnabled && (
            <NetflixSubtitleOverlay
              lines={hoverCaptionLines}
              size="compact"
              className="absolute inset-x-12 bottom-2.5 z-20"
            />
          )}

          {settings.hoverPreview && (
            <button
              type="button"
              onClick={togglePreviewMute}
              className="absolute right-2.5 bottom-2.5 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/75 text-white transition hover:border-white hover:bg-black/95"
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
              onClick={() => {
                triggerMobilePlayFullscreen();
                closePreview();
              }}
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
            <NetflixRateButton
              targetKey={`video:${episode.videoId}`}
              variant="circle"
              align="center"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                closePreview();
                openInfoModal(episode.seriesSlug, episode.videoId);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/45 text-neutral-200 transition hover:border-white hover:text-white"
              title="Episodes & Details"
              aria-label={`More info for ${episode.title}`}
            >
              <ChevronDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={closePreview}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/35 bg-white/10 text-white transition hover:bg-white hover:text-black lg:hidden"
              title="Close preview"
              aria-label="Close preview card"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <Link
          href={`/watch/player/${episode.videoId}`}
          onClick={() => setHoverPreview(null)}
          className="mt-2.5 block line-clamp-2 text-xs font-bold leading-snug text-white hover:underline"
        >
          {episode.episodeNumber !== undefined
            ? `EP.${episode.episodeNumber} · `
            : ""}
          {episode.title}
        </Link>

        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-300">
          <RatingScoreBadge summary={getSummary(`video:${episode.videoId}`)} compact />
          <span className="rounded-xs border border-white/30 px-1 text-[9px] font-bold text-white">
            {parentSeries?.maturityRating ?? "ALL"}
          </span>
          <span className="rounded-xs border border-white/25 px-1 text-[9px] font-bold text-neutral-200">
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

        {/* Live Global ❤️ / 😂 / 🔥 Reactions Bar */}
        <div className="mt-2 flex items-center gap-1.5">
          {(
            [
              { kind: "heart", emoji: "❤️", activeCls: "border-rose-400/70 bg-rose-500/25 text-white" },
              { kind: "laugh", emoji: "😂", activeCls: "border-amber-400/70 bg-amber-500/25 text-white" },
              { kind: "fire", emoji: "🔥", activeCls: "border-orange-400/70 bg-orange-500/25 text-white" },
            ] as const
          ).map((rx) => {
            const cnt = reactionsByVideo[episode.videoId]?.[rx.kind] ?? 0;
            const active = hasReacted(episode.videoId, rx.kind);
            return (
              <button
                key={rx.kind}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  addReaction(episode.videoId, rx.kind);
                }}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition active:scale-90 ${
                  active
                    ? rx.activeCls
                    : "border-white/15 bg-white/5 text-neutral-300 hover:border-white/35 hover:text-white"
                }`}
                aria-pressed={active}
              >
                <span>{rx.emoji}</span>
                {cnt > 0 && <span className="tabular-nums">{cnt}</span>}
              </button>
            );
          })}
        </div>

        {episode.members && episode.members.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {episode.members.map((name) => {
              const cast = getWatchCastMember(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => openCastModal(name)}
                  className="inline-flex items-center gap-1 rounded-xs bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200 transition hover:bg-white/20 hover:text-white"
                >
                  {cast?.emoji && <span>{cast.emoji}</span>}
                  <span>{name}</span>
                </button>
              );
            })}
          </div>
        ) : (
          parentSeries && (
            <p className="mt-1.5 truncate text-[11px] text-neutral-400">
              {parentSeries.genres.join(" · ")}
            </p>
          )
        )}
      </div>
    </div>
    </>
  );
}
