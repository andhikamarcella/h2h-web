"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Captions,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Grid3X3,
  Heart,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Shuffle,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import type { WatchShort } from "@/lib/watch/catalog";
import { getWatchCastMember } from "@/lib/watch/cast";
import {
  ensureYouTubeIframeAPI,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
import { HeartflixLogo } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";
import { useNetflixCaptions } from "./useNetflixCaptions";
import {
  H2HVideoCornerBadge,
  NetflixQuickCaptionMenu,
  NetflixSubtitleOverlay,
} from "./NetflixSubtitleOverlay";

function cleanShortHeadline(title: string): { headline: string; tags: string[] } {
  const tags = title.match(/#[\w가-힣]+/g) ?? [];
  const headline = title.replace(/#[\w가-힣]+/g, "").replace(/\s+/g, " ").trim();
  return {
    headline: headline || title,
    tags: tags.slice(0, 5),
  };
}

function shuffleOrder(count: number, pinnedIndex: number): number[] {
  const rest = Array.from({ length: count }, (_, i) => i).filter(
    (i) => i !== pinnedIndex,
  );
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [pinnedIndex, ...rest];
}

export function NetflixShortsPlayer() {
  const searchParams = useSearchParams();
  const initialVideoParam = searchParams.get("v");

  const {
    shorts,
    refreshCatalog,
    isShortLiked,
    toggleShortLike,
    getShortLikes,
    reactionsByVideo,
    hasReacted,
    addReaction,
    isInMyList,
    toggleMyList,
    openCastModal,
    settings,
    updateSettings,
    hydrated,
  } = useWatch();

  const [shuffleMode, setShuffleMode] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [shortCurrentTime, setShortCurrentTime] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const router = useRouter();
  const [drawerQuery, setDrawerQuery] = useState("");
  const [drawerLimit, setDrawerLimit] = useState(60);
  const [tapFeedback, setTapFeedback] = useState<"play" | "pause" | "like" | null>(
    null,
  );
  const [floatingHearts, setFloatingHearts] = useState<number[]>([]);

  const orderedShorts = useMemo<WatchShort[]>(() => {
    if (!shorts.length) return [];
    const pinIdx = initialVideoParam
      ? Math.max(
          0,
          shorts.findIndex((s) => s.videoId === initialVideoParam),
        )
      : 0;
    if (!shuffleMode) {
      if (pinIdx <= 0) return shorts;
      return [shorts[pinIdx], ...shorts.filter((_, i) => i !== pinIdx)];
    }
    const order = shuffleOrder(shorts.length, pinIdx);
    return order.map((idx) => shorts[idx]);
  }, [shorts, initialVideoParam, shuffleMode]);

  const filteredDrawerShorts = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    if (!q) return orderedShorts;
    return orderedShorts.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.members.some((m) => m.toLowerCase().includes(q)),
    );
  }, [orderedShorts, drawerQuery]);

  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(0, orderedShorts.length - 1));
  const activeShort = orderedShorts[safeIndex];

  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const ytRef = useRef<YTPlayerInstance | null>(null);
  const mutedRef = useRef(muted);
  const autoAdvanceRef = useRef(autoAdvance);
  const lastTapRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  const scrollToIndex = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(orderedShorts.length - 1, nextIdx));
      setActiveIndex(clamped);
      const container = scrollerRef.current;
      if (!container) return;
      const slide = container.children.item(clamped) as HTMLElement | null;
      if (slide) {
        slide.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    },
    [orderedShorts.length],
  );

  // Sync activeIndex when user swipes or scrolls vertically
  useEffect(() => {
    const container = scrollerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const height = container.clientHeight;
      if (height <= 0) return;
      const idx = Math.round(container.scrollTop / height);
      if (idx >= 0 && idx < orderedShorts.length && idx !== safeIndex) {
        setActiveIndex(idx);
      }
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [orderedShorts.length, safeIndex]);

  const captionsEnabled = hydrated && settings.captionLang !== "off";
  const {
    activeLines: activeShortCaptionLines,
    resolvedLang: resolvedShortCaptionLang,
    effectiveLang: effectiveShortCaptionLang,
    syncPlayerCaptionEngine: syncShortCaptions,
  } = useNetflixCaptions({
    videoId: activeShort?.videoId,
    captionLang: settings.captionLang || "auto",
    enabled: hydrated && !drawerOpen && Boolean(activeShort?.videoId),
    currentTimeSeconds: shortCurrentTime,
  });

  const syncShortCaptionsRef = useRef(syncShortCaptions);
  useEffect(() => {
    syncShortCaptionsRef.current = syncShortCaptions;
    if (videoReady && ytRef.current) {
      syncShortCaptions(ytRef.current);
    }
  }, [videoReady, syncShortCaptions]);

  const [shortCaptionMenuOpen, setShortCaptionMenuOpen] = useState(false);

  const toggleShortCaptions = useCallback(() => {
    setShortCaptionMenuOpen((v) => !v);
  }, []);

  const handleShortCaptionSelect = useCallback(
    (code: string) => {
      updateSettings({ captionLang: code });
      setShortCaptionMenuOpen(false);
    },
    [updateSettings],
  );

  // Mount clean zero-HUD YouTube player only for currently active Short (unmounted while archive drawer is open)
  useEffect(() => {
    if (!activeShort || drawerOpen) return;
    let cancelled = false;
    const host = playerHostRef.current;
    if (!host) return;

    const resetTimer = window.setTimeout(() => {
      setVideoReady(false);
      setPaused(false);
      setProgressPct(0);
      setShortCurrentTime(0);
    }, 0);

    const node = document.createElement("div");
    node.className = "h-full w-full";
    host.replaceChildren(node);
    const origin = typeof window !== "undefined" ? window.location.origin : "";

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(node, {
          videoId: activeShort.videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: mutedRef.current ? 1 : 0,
            controls: 0,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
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
              if (mutedRef.current) {
                evt.target.mute();
              } else {
                try {
                  evt.target.unMute();
                  evt.target.setVolume(80);
                } catch {
                  // Browser autoplay fallback if unmuted blocked before gesture
                  evt.target.mute();
                  setMuted(true);
                }
              }
              syncShortCaptionsRef.current(evt.target);
              evt.target.playVideo();
            },
            onApiChange: (evt) => {
              syncShortCaptionsRef.current(evt.target);
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                setPaused(false);
                syncShortCaptionsRef.current(evt.target);
                window.setTimeout(() => {
                  if (!cancelled) setVideoReady(true);
                }, 320);
              } else if (evt.data === 2) {
                setPaused(true);
              } else if (evt.data === 0) {
                if (autoAdvanceRef.current && safeIndex + 1 < orderedShorts.length) {
                  scrollToIndex(safeIndex + 1);
                } else {
                  try {
                    evt.target.seekTo(0, true);
                    evt.target.playVideo();
                  } catch {
                    // Ignore replay error.
                  }
                }
              }
            },
            onError: () => {
              setVideoReady(false);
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
          // Ignore cleanup error.
        }
        ytRef.current = null;
      }
      host.replaceChildren();
    };
  }, [activeShort, drawerOpen, safeIndex, orderedShorts.length, scrollToIndex]);

  // Smooth thin Netflix progress tracker + subtitle clock for active Short
  useEffect(() => {
    const interval = window.setInterval(() => {
      const player = ytRef.current;
      if (!player) return;
      try {
        const cur = player.getCurrentTime?.() ?? 0;
        const dur = player.getDuration?.() ?? 0;
        setShortCurrentTime(cur);
        if (dur > 0) {
          setProgressPct(Math.min(100, Math.max(0, (cur / dur) * 100)));
        }
      } catch {
        // Ignore polling errors.
      }
    }, 150);
    return () => window.clearInterval(interval);
  }, [activeShort?.videoId]);

  const togglePlayPause = useCallback(() => {
    const player = ytRef.current;
    if (!player) return;
    try {
      const state = player.getPlayerState?.();
      if (state === 1) {
        player.pauseVideo();
        setPaused(true);
        setTapFeedback("pause");
      } else {
        player.playVideo();
        setPaused(false);
        setTapFeedback("play");
      }
      window.setTimeout(() => setTapFeedback(null), 550);
    } catch {
      // Ignore toggle error.
    }
  }, []);

  const toggleMute = useCallback(() => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    const player = ytRef.current;
    if (!player) return;
    try {
      if (nextMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(80);
      }
    } catch {
      // Ignore mute toggle error.
    }
  }, [muted]);

  const triggerLikeBurst = useCallback(
    (videoId: string, forceLike = false) => {
      if (!forceLike || !isShortLiked(videoId)) {
        toggleShortLike(videoId);
      }
      const key = Date.now() + Math.random();
      setFloatingHearts((prev) => [...prev, key]);
      setTapFeedback("like");
      window.setTimeout(() => {
        setFloatingHearts((prev) => prev.filter((item) => item !== key));
        setTapFeedback(null);
      }, 700);
    },
    [isShortLiked, toggleShortLike],
  );

  // Keyboard & Google TV Remote shortcuts: Up / Down / Space / M / Media / Back
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput = Boolean(
        target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.isContentEditable),
      );
      if (e.key === "Escape" || e.key === "GoBack" || e.key === "BrowserBack") {
        e.preventDefault();
        if (drawerOpen) {
          setDrawerOpen(false);
        } else {
          router.push("/watch");
        }
        return;
      }
      if (isTextInput || drawerOpen) return;

      if (e.key === "ArrowDown" || e.key === "j" || e.key === "J") {
        e.preventDefault();
        scrollToIndex(safeIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "k" || e.key === "K") {
        e.preventDefault();
        scrollToIndex(safeIndex - 1);
      } else if (
        e.key === " " ||
        e.key === "Enter" ||
        e.key === "MediaPlayPause" ||
        e.key === "MediaPlay" ||
        e.key === "MediaPause"
      ) {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key.toLowerCase() === "m") {
        e.preventDefault();
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen, router, safeIndex, scrollToIndex, toggleMute, togglePlayPause]);

  const handleVideoTap = (videoId: string) => {
    const now = Date.now();
    if (now - lastTapRef.current < 260) {
      if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
      lastTapRef.current = 0;
      triggerLikeBurst(videoId, true);
    } else {
      lastTapRef.current = now;
      tapTimerRef.current = window.setTimeout(() => {
        togglePlayPause();
      }, 220);
    }
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await refreshCatalog(true);
    setRefreshing(false);
    scrollToIndex(0);
  };

  const handleShufflePlay = () => {
    setShuffleMode((v) => !v);
    const randIdx =
      orderedShorts.length > 1
        ? Math.floor(Math.random() * orderedShorts.length)
        : 0;
    scrollToIndex(randIdx);
  };

  return (
    <div className="relative h-screen h-[100dvh] w-full overflow-hidden bg-black text-white select-none">
      {/* Top Floating Netflix Fast-Laughs / Shorts Theater Bar */}
      <header
        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))" }}
        className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between gap-2 bg-gradient-to-b from-black/85 via-black/45 to-transparent px-3 pb-6 sm:px-6 sm:pt-4"
      >
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <Link
            href="/watch"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/25 transition hover:bg-white hover:text-black"
            aria-label="Back to Heartflix Home"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex items-center gap-2">
            <HeartflixLogo className="h-4 w-auto sm:h-5" />
            <span className="rounded-xs bg-[#e50914] px-1.5 py-0.5 text-[10px] font-black tracking-widest text-white uppercase">
              SHORTS
            </span>
          </div>
          <span className="hidden rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-neutral-300 md:inline-flex">
            All {orderedShorts.length.toLocaleString()} clips
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              setDrawerLimit(60);
              setDrawerOpen(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-black/75 px-2.5 py-1.5 text-[11px] font-semibold text-neutral-100 transition hover:bg-white/15 sm:gap-1.5 sm:px-3 sm:text-xs"
            aria-label="Browse all Shorts"
          >
            <Grid3X3 className="h-3.5 w-3.5 text-[#e50914]" />
            <span>{orderedShorts.length.toLocaleString()}</span>
          </button>

          <button
            type="button"
            onClick={handleShufflePlay}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition sm:gap-1.5 sm:px-3 sm:text-xs ${
              shuffleMode
                ? "border-[#e50914] bg-[#e50914] text-white"
                : "border-white/25 bg-black/75 text-neutral-100 hover:bg-white/15"
            }`}
            aria-label="Shuffle Shorts"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoAdvance((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition sm:px-3 sm:text-xs ${
              autoAdvance
                ? "border-white bg-white text-black"
                : "border-white/25 bg-black/75 text-neutral-200 hover:bg-white/15"
            }`}
          >
            <span className="hidden sm:inline">Auto-Next</span>
            <span className="sm:hidden">Auto</span>
          </button>

          <button
            type="button"
            onClick={() => void handleManualRefresh()}
            disabled={refreshing}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/75 text-white transition hover:bg-white/20 disabled:opacity-60 sm:h-9 sm:w-9"
            title="Sync latest YouTube Shorts"
            aria-label="Sync latest YouTube Shorts"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${refreshing ? "animate-spin" : ""}`}
            />
          </button>
        </div>
      </header>

      {/* Vertical Snap-Scroll Reel (Lightweight windowed slides so ALL 1000+ Shorts scroll smoothly) */}
      <div
        ref={scrollerRef}
        className="h-screen h-[100dvh] w-full snap-y snap-mandatory overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {orderedShorts.map((short, idx) => {
          const isActive = idx === safeIndex;
          const isNear = Math.abs(idx - safeIndex) <= 3;

          if (!isNear) {
            return (
              <section
                key={short.videoId}
                className="h-screen h-[100dvh] w-full snap-start bg-black"
                aria-hidden="true"
              />
            );
          }

          const liked = isShortLiked(short.videoId);
          const globalShortLikes = getShortLikes(short.videoId);
          const shortReactions = reactionsByVideo[short.videoId] ?? { heart: 0, laugh: 0, fire: 0 };
          const inList = isInMyList("episode", short.videoId);
          const { headline, tags } = cleanShortHeadline(short.title);

          return (
            <section
              key={short.videoId}
              className="relative flex h-screen h-[100dvh] w-full snap-start items-center justify-center px-0 sm:px-6 sm:pt-14 sm:pb-5"
            >
              {/* Centered Netflix 9:16 Shorts Theater Card */}
              <div className="relative isolate h-full w-full overflow-hidden bg-black sm:aspect-[9/16] sm:h-full sm:max-h-[calc(100dvh-76px)] sm:w-auto sm:rounded-xl sm:ring-1 sm:ring-white/20">
                {/* Crisp Portrait Thumbnail Backdrop */}
                <img
                  src={short.thumbnailPortrait}
                  draggable={false}
                  decoding="async"
                  onError={(e) => {
                    if (e.currentTarget.src !== short.thumbnailFallback) {
                      e.currentTarget.src = short.thumbnailFallback;
                    }
                  }}
                  alt={short.title}
                  className="pointer-events-none relative z-0 h-full w-full object-cover select-none"
                />

                {/* Active Zero-HUD YouTube Player Container */}
                {isActive && (
                  <div
                    ref={playerHostRef}
                    className={`pointer-events-none absolute inset-0 z-0 h-full w-full transition-opacity duration-300 ${
                      videoReady ? "opacity-100" : "opacity-0"
                    }`}
                    aria-hidden="true"
                  />
                )}

                {/* Bottom & Top Cinema Gradients */}
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/92 via-transparent to-black/45" />

                {/* Full-Canvas Tap/Double-Tap Hit Area */}
                <button
                  type="button"
                  onClick={() => handleVideoTap(short.videoId)}
                  aria-label={paused ? "Play Short" : "Pause Short"}
                  className="absolute inset-0 z-10 cursor-pointer bg-transparent"
                />

                {/* Center Tap Feedback Overlay */}
                {isActive && (paused || tapFeedback) && (
                  <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                    {tapFeedback === "like" ? (
                      <Heart className="h-20 w-20 animate-ping fill-[#e50914] text-[#e50914]" />
                    ) : (
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/30">
                        {paused || tapFeedback === "pause" ? (
                          <Pause className="h-7 w-7 fill-white" />
                        ) : (
                          <Play className="ml-0.5 h-7 w-7 fill-white" />
                        )}
                      </span>
                    )}
                  </div>
                )}

                {/* Floating Like Hearts */}
                {isActive &&
                  floatingHearts.map((fid) => (
                    <span
                      key={fid}
                      className="pointer-events-none absolute right-14 bottom-40 z-30 animate-bounce text-3xl drop-shadow-lg"
                    >
                      💖
                    </span>
                  ))}

                {/* Tilted H2H PNG Logo in Top-Right of Short */}
                <H2HVideoCornerBadge compact className="top-14 right-3 sm:top-4 sm:right-4" />

                {/* Netflix Right-Side Vertical Action Stack */}
                <div className="absolute right-3 bottom-24 z-30 flex flex-col items-center gap-3 sm:right-4 sm:bottom-14">
                  <button
                    type="button"
                    onClick={() => triggerLikeBurst(short.videoId, false)}
                    className="group flex flex-col items-center gap-1"
                    aria-label={liked ? "Unlike Short" : "Like Short"}
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border transition active:scale-90 ${
                        liked
                          ? "border-[#e50914] bg-[#e50914] text-white"
                          : "border-white/30 bg-black/70 text-white hover:bg-black/90"
                      }`}
                    >
                      <Heart
                        className={`h-5 w-5 ${liked ? "fill-white" : ""}`}
                      />
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-200 tabular-nums">
                      {globalShortLikes > 0 ? globalShortLikes : liked ? "Liked" : "Like"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => addReaction(short.videoId, "laugh")}
                    className="flex flex-col items-center gap-0.5"
                    aria-label="React Laugh"
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full border text-base transition active:scale-90 ${
                        hasReacted(short.videoId, "laugh")
                          ? "border-amber-400 bg-amber-500/30"
                          : "border-white/25 bg-black/70 hover:bg-black/90"
                      }`}
                    >
                      😂
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-200 tabular-nums">
                      {shortReactions.laugh > 0 ? shortReactions.laugh : "Haha"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => addReaction(short.videoId, "fire")}
                    className="flex flex-col items-center gap-0.5"
                    aria-label="React Fire"
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full border text-base transition active:scale-90 ${
                        hasReacted(short.videoId, "fire")
                          ? "border-orange-400 bg-orange-500/30"
                          : "border-white/25 bg-black/70 hover:bg-black/90"
                      }`}
                    >
                      🔥
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-200 tabular-nums">
                      {shortReactions.fire > 0 ? shortReactions.fire : "Fire"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleMyList("episode", short.videoId)}
                    className="flex flex-col items-center gap-1"
                    aria-label={inList ? "Saved in My List" : "Save Short"}
                  >
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border transition active:scale-90 ${
                        inList
                          ? "border-white bg-white text-black"
                          : "border-white/30 bg-black/70 text-white hover:bg-black/90"
                      }`}
                    >
                      {inList ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <Plus className="h-5 w-5" />
                      )}
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-200">
                      My List
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    className="flex flex-col items-center gap-1"
                    aria-label={muted ? "Unmute Short" : "Mute Short"}
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white transition hover:bg-black/90 active:scale-90">
                      {muted ? (
                        <VolumeX className="h-5 w-5" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-200">
                      {muted ? "Muted" : "Sound"}
                    </span>
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={toggleShortCaptions}
                      className="flex flex-col items-center gap-1"
                      aria-label="Choose subtitle language"
                      aria-expanded={shortCaptionMenuOpen}
                      title="Subtitle Language"
                    >
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full border transition active:scale-90 ${
                          captionsEnabled
                            ? "border-white bg-white text-black"
                            : "border-white/30 bg-black/70 text-white hover:bg-black/90"
                        }`}
                      >
                        <Captions className="h-5 w-5" />
                      </span>
                      <span className="text-[10px] font-semibold uppercase text-neutral-200">
                        {captionsEnabled
                          ? (resolvedShortCaptionLang || effectiveShortCaptionLang)
                          : "CC Off"}
                      </span>
                    </button>
                    {shortCaptionMenuOpen && (
                      <NetflixQuickCaptionMenu
                        value={settings.captionLang || "auto"}
                        effectiveLang={effectiveShortCaptionLang}
                        onSelect={handleShortCaptionSelect}
                        className="absolute right-14 bottom-0"
                      />
                    )}
                  </div>

                  <a
                    href={short.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1"
                    aria-label="Open on YouTube"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white transition hover:bg-black/90 active:scale-90">
                      <ExternalLink className="h-4 w-4" />
                    </span>
                    <span className="text-[10px] font-semibold text-neutral-200 drop-shadow">
                      YouTube
                    </span>
                  </a>
                </div>

                {/* Shorts Unified Netflix / H2H Special Subtitle Overlay */}
                {isActive && captionsEnabled && activeShortCaptionLines.length > 0 && (
                  <NetflixSubtitleOverlay
                    lines={activeShortCaptionLines}
                    size="small"
                    className="absolute right-18 bottom-38 left-4 z-[25]"
                  />
                )}

                {/* Bottom-Left Netflix Title, Metadata & Member Cast Pills */}
                <div className="pointer-events-auto absolute right-18 bottom-6 left-4 z-30 space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-xs bg-[#e50914] px-1.5 py-0.5 text-[9px] font-black tracking-widest text-white uppercase">
                      H2H SHORTS
                    </span>
                    <span className="rounded-xs bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                      {idx + 1} / {orderedShorts.length}
                    </span>
                    {short.viewCountText && (
                      <span className="text-[11px] font-semibold text-neutral-300">
                        {short.viewCountText}
                      </span>
                    )}
                    {short.publishedAt && (
                      <span className="text-[11px] text-neutral-400">
                        · {short.publishedAt.slice(0, 10)}
                      </span>
                    )}
                  </div>

                  <p className="text-base leading-snug font-bold text-white drop-shadow-md sm:text-lg">
                    {headline}
                  </p>

                  {tags.length > 0 && (
                    <p className="truncate text-[11px] font-medium text-neutral-300">
                      {tags.join(" ")}
                    </p>
                  )}

                  {short.members.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {short.members.map((mName) => {
                        const cast = getWatchCastMember(mName);
                        return (
                          <button
                            key={mName}
                            type="button"
                            onClick={() => openCastModal(mName)}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-black/70 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs transition hover:border-white hover:bg-white/20"
                          >
                            {cast?.emoji && <span>{cast.emoji}</span>}
                            <span>{mName}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Crimson Netflix Progress Scrubber */}
                {isActive && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[3px] bg-white/25">
                    <div
                      className="h-full bg-[#e50914] transition-[width] duration-200"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>

      {/* Desktop Side Up/Down Controls */}
      <div className="pointer-events-auto fixed top-1/2 right-6 z-40 hidden -translate-y-1/2 flex-col gap-2.5 md:flex">
        <button
          type="button"
          onClick={() => scrollToIndex(safeIndex - 1)}
          disabled={safeIndex <= 0}
          aria-label="Previous Short"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/75 text-white transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronUp className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => scrollToIndex(safeIndex + 1)}
          disabled={safeIndex >= orderedShorts.length - 1}
          aria-label="Next Short"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/75 text-white transition hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronDown className="h-5 w-5" />
        </button>
      </div>

      {/* All Shorts Complete Archive Browser Drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex w-full max-w-full flex-col overflow-x-hidden bg-[#141414]"
          role="dialog"
          aria-modal="true"
          aria-label="All H2H YouTube Shorts"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
            <div>
              <h2 className="text-base font-bold text-white sm:text-lg">
                All @hearts2hearts.official Shorts ({filteredDrawerShorts.length.toLocaleString()})
              </h2>
              <p className="text-[11px] text-neutral-400">
                Tap any Short to jump straight into playback
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-black"
              aria-label="Close all Shorts drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="border-b border-white/10 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-2 rounded-[4px] border border-white/15 bg-[#1d1d1d] px-3 py-2">
              <Search className="h-4 w-4 text-neutral-400" />
              <input
                type="search"
                value={drawerQuery}
                onChange={(e) => {
                  setDrawerQuery(e.target.value);
                  setDrawerLimit(60);
                }}
                placeholder="Filter by title or member (Jiwoo, Carmen, Ian...)"
                className="w-full bg-transparent text-xs text-white placeholder-neutral-500 focus:outline-none sm:text-sm"
              />
            </div>
          </div>

          <div
            className="flex-1 overflow-y-auto px-4 py-4 sm:px-6"
            onScroll={(e) => {
              const el = e.currentTarget;
              if (el.scrollTop + el.clientHeight >= el.scrollHeight - 400) {
                setDrawerLimit((prev) =>
                  prev < filteredDrawerShorts.length
                    ? Math.min(filteredDrawerShorts.length, prev + 60)
                    : prev,
                );
              }
            }}
          >
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
              {filteredDrawerShorts.slice(0, drawerLimit).map((s) => (
                <button
                  key={s.videoId}
                  type="button"
                  onClick={() => {
                    const targetIdx = orderedShorts.findIndex(
                      (item) => item.videoId === s.videoId,
                    );
                    setDrawerOpen(false);
                    if (targetIdx >= 0) {
                      scrollToIndex(targetIdx);
                    }
                  }}
                  className="group relative aspect-[9/16] overflow-hidden rounded-[4px] bg-black text-left ring-1 ring-white/10 transition hover:ring-white/60"
                >
                  <img
                    src={s.thumbnailPortrait}
                    draggable={false}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      if (e.currentTarget.src !== s.thumbnailFallback) {
                        e.currentTarget.src = s.thumbnailFallback;
                      }
                    }}
                    alt={s.title}
                    className="pointer-events-none h-full w-full object-cover select-none"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
                  <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5">
                    <p className="line-clamp-2 text-[10px] leading-tight font-semibold text-white">
                      {cleanShortHeadline(s.title).headline}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            {drawerLimit < filteredDrawerShorts.length && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => setDrawerLimit(filteredDrawerShorts.length)}
                  className="cursor-pointer rounded-[4px] border border-white/25 px-5 py-2 text-xs font-semibold text-white hover:bg-white/15"
                >
                  Show All Remaining (
                  {(filteredDrawerShorts.length - drawerLimit).toLocaleString()} more)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
