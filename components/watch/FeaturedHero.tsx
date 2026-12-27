"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Captions,
  Play,
  Info,
  Plus,
  Check,
  Volume2,
  VolumeX,
  Clock,
  ChevronLeft,
  ChevronRight,
  Flame,
  Shuffle,
  SkipForward,
} from "lucide-react";
import type { VideoHighlightMoment } from "@/lib/watch/highlights-server";
import {
  buildDynamicHeroReels,
  HERO_SERIES_REELS,
  pickStarterVideoId,
  type HeroSeriesReel,
} from "@/lib/watch/hero-trailers";
import {
  ensureYouTubeIframeAPI,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { HEARTSFLIX_BRAND_ASSETS } from "@/lib/watch/heartsflix-assets";
import { useAppState } from "@/components/providers/AppStateProvider";
import { HeartflixRibbon } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";
import { useNetflixCaptions } from "./useNetflixCaptions";
import {
  H2HVideoCornerBadge,
  NetflixQuickCaptionMenu,
} from "./NetflixSubtitleOverlay";
import {
  formatDurationVerbose,
  formatLastWatchedRelative,
  formatSecondsClock,
  getSeriesTotalSeconds,
} from "./watch-helpers";

const LAST_HERO_SLUG_KEY = "heartflix_last_hero_slug";
const RECENT_HERO_CUTS_KEY = "heartflix_recent_hero_cuts";

function readRecentCutIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(RECENT_HERO_CUTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

function recordPlayedCutId(videoId: string): void {
  if (typeof window === "undefined" || !videoId) return;
  try {
    const prev = readRecentCutIds().filter((id) => id !== videoId);
    const next = [videoId, ...prev].slice(0, 24);
    window.sessionStorage.setItem(RECENT_HERO_CUTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage write errors.
  }
}

function pickRandomOtherIndex(length: number, currentIndex: number): number {
  if (length <= 1) return 0;
  const candidates: number[] = [];
  for (let i = 0; i < length; i++) {
    if (i !== currentIndex) candidates.push(i);
  }
  return candidates[Math.floor(Math.random() * candidates.length)] ?? 0;
}

export function FeaturedHero() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const {
    series,
    recentlyAddedIds,
    catalogSyncedAt,
    getSeries,
    getEpisode,
    isInMyList,
    toggleMyList,
    openInfoModal,
    continueWatching,
    getProgressForVideo,
    settings,
    updateSettings,
    effectiveEcoMode,
    activePreviewId,
    profileSelected,
    showProfilePicker,
    hydrated,
  } = useWatch();

  const [heroOrder, setHeroOrder] = useState<HeroSeriesReel[]>(HERO_SERIES_REELS);
  const [heroIndex, setHeroIndex] = useState(0);
  const [starterBySlug, setStarterBySlug] = useState<Record<string, string>>({});
  const [cutIndex, setCutIndex] = useState(0);
  const [cutTransitioning, setCutTransitioning] = useState(false);

  const heroRef = useRef<HTMLElement | null>(null);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const currentVideoIdRef = useRef<string>("");

  const [heroVisible, setHeroVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [dragOffset, setDragOffset] = useState(0);
  const [pageSettled, setPageSettled] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [heroCurrentTime, setHeroCurrentTime] = useState(0);
  const [heroCaptionMenuOpen, setHeroCaptionMenuOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [videoHighlights, setVideoHighlights] = useState<VideoHighlightMoment[]>([]);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const highlightsCacheRef = useRef<Map<string, VideoHighlightMoment[]>>(new Map());
  const isMutedRef = useRef(true);
  const swipeRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    axis: "none" | "h" | "v";
  }>({ startX: 0, startY: 0, lastX: 0, axis: "none" });

  const activeReel = heroOrder[heroIndex] ?? HERO_SERIES_REELS[0];
  const featuredSeries =
    getSeries(activeReel.seriesSlug) ?? series[0];

  const primaryVideoId =
    starterBySlug[featuredSeries.slug] ?? activeReel.starterVideoIds[0];
  const featuredEpisode =
    getEpisode(primaryVideoId) ??
    getEpisode(featuredSeries.heroVideoId) ??
    featuredSeries.episodes[0];

  const activeCut = activeReel.cuts[cutIndex] ?? activeReel.cuts[0];
  const activeCutEpisode = getEpisode(activeCut.videoId) ?? featuredEpisode;

  const [failedThumbUrl, setFailedThumbUrl] = useState<string | null>(null);
  const imgSrc =
    failedThumbUrl === activeCutEpisode.thumbnail
      ? activeCutEpisode.thumbnailFallback
      : activeCutEpisode.thumbnail;

  const rebuildFreshReels = useCallback(
    (excludeSlug?: string | null) => {
      const recentCuts = readRecentCutIds();
      const dynamic = buildDynamicHeroReels(
        series,
        excludeSlug,
        recentCuts,
        recentlyAddedIds,
      );
      const picks: Record<string, string> = {};
      for (const reel of dynamic) {
        picks[reel.seriesSlug] = pickStarterVideoId(reel);
      }
      setHeroOrder(dynamic);
      setStarterBySlug(picks);
      setHeroIndex(0);
      setCutIndex(0);
      if (dynamic[0]) {
        try {
          window.sessionStorage.setItem(
            LAST_HERO_SLUG_KEY,
            dynamic[0].seriesSlug,
          );
        } catch {
          // Ignore storage write errors.
        }
      }
    },
    [series, recentlyAddedIds],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      let lastSlug: string | null = null;
      try {
        lastSlug = window.sessionStorage.getItem(LAST_HERO_SLUG_KEY);
      } catch {
        // Ignore storage read errors.
      }
      rebuildFreshReels(lastSlug);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [catalogSyncedAt, rebuildFreshReels]);

  useEffect(() => {
    if (activeCut?.videoId) {
      recordPlayedCutId(activeCut.videoId);
    }
  }, [activeCut?.videoId]);

  const latestResume =
    hydrated && continueWatching.length > 0 ? continueWatching[0] : undefined;
  const resumeEpisode = latestResume
    ? getEpisode(latestResume.videoId)
    : undefined;

  const seriesProgress = getProgressForVideo(featuredEpisode.videoId);
  const inMyList = isInMyList("series", featuredSeries.slug);
  const totalRuntime = formatDurationVerbose(
    getSeriesTotalSeconds(featuredSeries.episodes),
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPageSettled(true);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroVisible(entry.isIntersecting);
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setTabVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  const cardPreviewClaimed =
    activePreviewId !== null && activePreviewId !== "hero";

  const shouldBootPlayer =
    settings.heroPreview &&
    !effectiveEcoMode &&
    pageSettled &&
    hydrated &&
    profileSelected &&
    !showProfilePicker &&
    heroVisible &&
    tabVisible;

  const shouldRunPreview =
    shouldBootPlayer &&
    !cardPreviewClaimed;

  const activeHighlight = videoHighlights[highlightIndex] ?? null;

  // Fetch authentic viewer-comment / chapter timestamp highlights for the active hero video
  useEffect(() => {
    const vid = activeCut?.videoId;
    if (!vid || !shouldBootPlayer) return;

    let cancelled = false;
    const applyMoments = (moments: VideoHighlightMoment[]) => {
      if (cancelled) return;
      setVideoHighlights(moments);
      if (moments.length > 0) {
        const pick = Math.floor(Math.random() * moments.length);
        setHighlightIndex(pick);
        const chosen = moments[pick];
        const targetSec = Math.max(2, chosen.startSeconds - 3);
        const player = ytPlayerRef.current;
        if (player && currentVideoIdRef.current === vid) {
          try {
            player.seekTo(targetSec, true);
            player.playVideo();
          } catch {
            // Ignore seek timing race before player ready.
          }
        }
      } else {
        setHighlightIndex(0);
      }
    };

    const cached = highlightsCacheRef.current.get(vid);
    if (cached) {
      const t = window.setTimeout(() => applyMoments(cached), 0);
      return () => {
        cancelled = true;
        window.clearTimeout(t);
      };
    }

    const resetT = window.setTimeout(() => {
      setVideoHighlights([]);
    }, 0);
    void fetch(`/api/watch/highlights?videoId=${encodeURIComponent(vid)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { moments?: VideoHighlightMoment[] } | null) => {
        const list = Array.isArray(data?.moments) ? data.moments : [];
        highlightsCacheRef.current.set(vid, list);
        applyMoments(list);
      })
      .catch(() => {
        if (!cancelled) {
          setVideoHighlights([]);
        }
      });

    return () => {
      cancelled = true;
      window.clearTimeout(resetT);
    };
  }, [activeCut?.videoId, shouldBootPlayer]);

  const jumpToNextHighlight = () => {
    if (videoHighlights.length === 0) {
      handleShuffleNow();
      return;
    }
    const nextIdx = pickRandomOtherIndex(videoHighlights.length, highlightIndex);
    setHighlightIndex(nextIdx);
    const chosen = videoHighlights[nextIdx];
    const player = ytPlayerRef.current;
    if (chosen && player) {
      try {
        player.seekTo(Math.max(2, chosen.startSeconds - 3), true);
        player.playVideo();
      } catch {
        // Ignore seek error.
      }
    }
  };

  const advanceToSeriesIndex = useCallback(
    (nextIndex: number) => {
      setCutTransitioning(true);
      setPreviewPlaying(false);
      window.setTimeout(() => {
        if (nextIndex >= heroOrder.length) {
          rebuildFreshReels(featuredSeries.slug);
          window.setTimeout(() => setCutTransitioning(false), 240);
          return;
        }
        const resolvedIndex =
          nextIndex < 0 ? (heroOrder.length - 1) : nextIndex;
        const targetReel = heroOrder[resolvedIndex];
        if (targetReel) {
          try {
            window.sessionStorage.setItem(
              LAST_HERO_SLUG_KEY,
              targetReel.seriesSlug,
            );
          } catch {
            // Ignore storage write errors.
          }
        }
        setHeroIndex(resolvedIndex);
        setCutIndex(0);
        window.setTimeout(() => setCutTransitioning(false), 240);
      }, 200);
    },
    [featuredSeries.slug, heroOrder, rebuildFreshReels],
  );

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    swipeRef.current = {
      startX: t.clientX,
      startY: t.clientY,
      lastX: t.clientX,
      axis: "none",
    };
  };

  const handleHeroTouchMove = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (!t) return;
    const dx = t.clientX - swipeRef.current.startX;
    const dy = t.clientY - swipeRef.current.startY;
    swipeRef.current.lastX = t.clientX;

    if (swipeRef.current.axis === "none") {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      swipeRef.current.axis = Math.abs(dx) > Math.abs(dy) * 1.15 ? "h" : "v";
    }

    if (swipeRef.current.axis === "h") {
      const clamped = Math.max(-56, Math.min(56, dx * 0.35));
      setDragOffset(clamped);
    }
  };

  const handleHeroTouchEnd = () => {
    const dx = swipeRef.current.lastX - swipeRef.current.startX;
    const axis = swipeRef.current.axis;
    swipeRef.current.axis = "none";
    setDragOffset(0);
    if (axis !== "h") return;
    if (dx < -40) {
      advanceToSeriesIndex(heroIndex + 1);
    } else if (dx > 40) {
      advanceToSeriesIndex(heroIndex - 1);
    }
  };

  const handleShuffleNow = () => {
    setCutTransitioning(true);
    setPreviewPlaying(false);
    window.setTimeout(() => {
      rebuildFreshReels(featuredSeries.slug);
      window.setTimeout(() => setCutTransitioning(false), 220);
    }, 160);
  };

  const heroCaptionsEnabled = hydrated && settings.captionLang !== "off";
  const {
    activeLines: heroCaptionLines,
    resolvedLang: heroResolvedLang,
    effectiveLang: heroEffectiveLang,
    syncPlayerCaptionEngine: syncHeroCaptions,
  } = useNetflixCaptions({
    videoId: activeCutEpisode.videoId,
    captionLang: settings.captionLang || "auto",
    enabled: hydrated && shouldBootPlayer && Boolean(activeCutEpisode.videoId),
    currentTimeSeconds: heroCurrentTime,
  });

  const syncHeroCaptionsRef = useRef(syncHeroCaptions);
  useEffect(() => {
    syncHeroCaptionsRef.current = syncHeroCaptions;
    if (previewPlaying && ytPlayerRef.current) {
      syncHeroCaptions(ytPlayerRef.current);
    }
  }, [previewPlaying, syncHeroCaptions]);

  useEffect(() => {
    if (!previewPlaying || !shouldRunPreview) return;
    const poll = window.setInterval(() => {
      if (document.hidden) return;
      const player = ytPlayerRef.current;
      if (!player) return;
      try {
        const cur = player.getCurrentTime?.() ?? 0;
        setHeroCurrentTime(cur);
      } catch {
        // Ignore timing poll errors.
      }
    }, 450);
    return () => window.clearInterval(poll);
  }, [previewPlaying, shouldRunPreview, activeCutEpisode.videoId]);

  const handleHeroCaptionSelect = (code: string) => {
    updateSettings({ captionLang: code });
    setHeroCaptionMenuOpen(false);
  };

  const toggleHeroCaptions = () => {
    setHeroCaptionMenuOpen((v) => !v);
  };

  const firstCutOfReel = activeReel.cuts[0];
  useEffect(() => {
    if (!shouldBootPlayer || !firstCutOfReel) {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore destroy error.
        }
        ytPlayerRef.current = null;
      }
      const resetTimer = window.setTimeout(() => {
        setPreviewPlaying(false);
      }, 0);
      return () => window.clearTimeout(resetTimer);
    }

    let cancelled = false;
    const host = playerHostRef.current;
    if (!host) return;

    const container = document.createElement("div");
    container.className = "h-full w-full";
    host.replaceChildren(container);

    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    currentVideoIdRef.current = firstCutOfReel.videoId;

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(container, {
          videoId: firstCutOfReel.videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            playsinline: 1,
            rel: 0,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            start: firstCutOfReel.startSeconds,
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
              ytPlayerRef.current = evt.target;
              if (isMutedRef.current) {
                evt.target.mute();
              } else {
                evt.target.unMute();
                evt.target.setVolume(60);
              }
              const cached = highlightsCacheRef.current.get(
                firstCutOfReel.videoId,
              );
              if (cached && cached.length > 0) {
                const chosen = cached[0];
                evt.target.seekTo(Math.max(2, chosen.startSeconds - 3), true);
              }
              syncHeroCaptionsRef.current(evt.target);
              evt.target.playVideo();
            },
            onApiChange: (evt) => {
              syncHeroCaptionsRef.current(evt.target);
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                syncHeroCaptionsRef.current(evt.target);
                window.setTimeout(() => {
                  if (!cancelled) {
                    setCutTransitioning(false);
                    setPreviewPlaying(true);
                  }
                }, 400);
              } else if (evt.data === 2) {
                setPreviewPlaying(false);
              }
            },
            onError: () => {
              setPreviewPlaying(false);
            },
          },
        });
        ytPlayerRef.current = player;
      })
      .catch(() => {
        setPreviewPlaying(false);
      });

    return () => {
      cancelled = true;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore cleanup error.
        }
        ytPlayerRef.current = null;
      }
      host.replaceChildren();
    };
  }, [
    featuredSeries.slug,
    firstCutOfReel,
    shouldBootPlayer,
  ]);

  useEffect(() => {
    if (!shouldRunPreview || !activeCut) return;

    const cutDuration = activeCut.durationMs || 85_000;
    const timer = window.setTimeout(() => {
      const nextCut = cutIndex + 1;
      if (nextCut < activeReel.cuts.length) {
        const upcoming = activeReel.cuts[nextCut];
        setCutTransitioning(true);
        window.setTimeout(() => {
          setCutIndex(nextCut);
          const player = ytPlayerRef.current;
          if (player) {
            try {
              if (currentVideoIdRef.current === upcoming.videoId) {
                player.seekTo(upcoming.startSeconds, true);
                player.playVideo();
              } else {
                currentVideoIdRef.current = upcoming.videoId;
                player.loadVideoById?.({
                  videoId: upcoming.videoId,
                  startSeconds: upcoming.startSeconds,
                });
              }
            } catch {
              // Ignore YT seek timing edge case.
            }
          }
          window.setTimeout(() => setCutTransitioning(false), 360);
        }, 180);
      } else {
        advanceToSeriesIndex(heroIndex + 1);
      }
    }, cutDuration);

    return () => window.clearTimeout(timer);
  }, [
    shouldRunPreview,
    activeCut,
    cutIndex,
    activeReel.cuts,
    heroIndex,
    advanceToSeriesIndex,
  ]);

  useEffect(() => {
    const player = ytPlayerRef.current;
    if (!player) return;
    try {
      if (shouldRunPreview) {
        player.playVideo();
      } else {
        player.pauseVideo();
      }
    } catch {
      // Ignore timing state errors.
    }
  }, [shouldRunPreview]);

  const toggleHeroMute = () => {
    const player = ytPlayerRef.current;
    if (!player) return;
    try {
      if (isMuted) {
        player.unMute();
        player.setVolume(65);
        isMutedRef.current = false;
        setIsMuted(false);
      } else {
        player.mute();
        isMutedRef.current = true;
        setIsMuted(true);
      }
    } catch {
      // Ignore mute toggle error.
    }
  };

  const primaryLabel = useMemo(() => {
    if (seriesProgress) {
      return featuredEpisode.episodeNumber !== undefined
        ? `${isId ? "Lanjut" : "Resume"} EP.${featuredEpisode.episodeNumber}`
        : isId
          ? "Lanjut"
          : "Resume";
    }
    return featuredEpisode.episodeNumber !== undefined
      ? `${isId ? "Putar" : "Play"} EP.${featuredEpisode.episodeNumber}`
      : isId
        ? "Putar"
        : "Play";
  }, [seriesProgress, featuredEpisode.episodeNumber, isId]);

  return (
    <div className="bg-[#141414] pt-[98px] pb-3 md:pt-0 md:pb-0">
      <section
        ref={heroRef}
        aria-label="Featured Heartflix Spotlight"
        onTouchStart={handleHeroTouchStart}
        onTouchMove={handleHeroTouchMove}
        onTouchEnd={handleHeroTouchEnd}
        onTouchCancel={handleHeroTouchEnd}
        style={
          dragOffset !== 0
            ? { transform: `translate3d(${dragOffset}px, 0, 0)` }
            : undefined
        }
        className="hf-tv-hero group/hero relative isolate mx-4 flex h-[54svh] min-h-[340px] max-h-[480px] flex-col justify-end overflow-hidden rounded-2xl border border-white/15 bg-black shadow-2xl transition-transform duration-150 will-change-transform sm:mx-8 sm:min-h-[420px] sm:max-h-[520px] md:mx-0 md:h-[76vh] md:min-h-[320px] md:max-h-[860px] md:rounded-none md:border-0 md:shadow-none lg:h-[85vh] [@media(max-height:500px)]:h-[92svh] [@media(max-height:500px)]:min-h-[310px]"
      >
        {/* Full-bleed poster backdrop fallback (never hidden by opacity-0 so SSR/cached posters paint instantly) */}
        <div
          className="hf-skeleton pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        />
        <img
          key={imgSrc}
          src={imgSrc}
          alt={featuredSeries.title}
          draggable={false}
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
          onError={() => {
            if (failedThumbUrl !== activeCutEpisode.thumbnail) {
              setFailedThumbUrl(activeCutEpisode.thumbnail);
            }
          }}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center select-none"
        />

        {/* True 16:9 trailer cut player (0.1s crisp mask transition; auto desktop & mobile; auto-unmounts when scrolled away) */}
        <div
          className={`pointer-events-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden transition-opacity duration-100 ${
            previewPlaying && shouldRunPreview && !cutTransitioning
              ? "opacity-100"
              : "opacity-0"
          }`}
          aria-hidden="true"
        >
          <div
            ref={playerHostRef}
            className="aspect-video min-h-full min-w-full shrink-0 [&_iframe]:h-full [&_iframe]:w-full [&_iframe]:pointer-events-none"
          />
        </div>

        {/* Netflix Desktop Left + Bottom Vignette & Mobile Bottom Scrim */}
        <H2HVideoCornerBadge className="top-16 right-4 sm:top-20 sm:right-8 md:top-24 lg:right-14" />
        <div className="pointer-events-none absolute inset-0 z-10 hidden bg-gradient-to-r from-[#141414] via-[#141414]/45 to-transparent md:block" />
        <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#141414] via-[#141414]/45 to-black/20 md:via-[#141414]/20 md:to-black/30" />

        {/* Mobile Top-Right Auto-Preview Mute/Unmute Toggle & Highlight Skip */}
        <div className="absolute top-3 right-3 z-30 flex items-center gap-2 md:hidden">
          {previewPlaying && shouldRunPreview && videoHighlights.length > 1 && (
            <button
              type="button"
              onClick={jumpToNextHighlight}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full border border-white/30 bg-black/70 px-2.5 text-[10px] font-semibold text-white transition active:scale-95"
              aria-label="Jump to next highlight moment"
            >
              <SkipForward className="h-3 w-3 text-[#e50914]" />
              {isId ? "Momen" : "Moment"}
            </button>
          )}
          {previewPlaying && shouldRunPreview && (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={toggleHeroCaptions}
                  className={`flex h-8 cursor-pointer items-center justify-center gap-1 rounded-full border px-2 text-[10px] font-bold uppercase transition active:scale-95 ${
                    heroCaptionsEnabled
                      ? "border-white bg-white text-black"
                      : "border-white/40 bg-black/70 text-white"
                  }`}
                  aria-label="Choose hero subtitle language"
                  aria-expanded={heroCaptionMenuOpen}
                >
                  <Captions className="h-3.5 w-3.5" />
                  <span>{heroCaptionsEnabled ? (heroResolvedLang || heroEffectiveLang) : "CC"}</span>
                </button>
                {heroCaptionMenuOpen && (
                  <NetflixQuickCaptionMenu
                    value={settings.captionLang || "auto"}
                    effectiveLang={heroEffectiveLang}
                    onSelect={handleHeroCaptionSelect}
                    className="absolute top-10 right-0"
                  />
                )}
              </div>
              <button
                type="button"
                onClick={toggleHeroMute}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-black/70 text-white transition active:scale-95"
                aria-label={isMuted ? "Unmute hero preview" : "Mute hero preview"}
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            </>
          )}
        </div>

        {/* Hero Preview Netflix Sans Subtitle Overlay */}
        {previewPlaying && shouldRunPreview && heroCaptionsEnabled && heroCaptionLines.length > 0 && (
          <div
            className="pointer-events-none absolute inset-x-4 bottom-[268px] z-[25] flex flex-col items-center text-center sm:bottom-[284px] md:inset-x-auto md:bottom-8 md:left-1/2 md:w-full md:max-w-2xl md:-translate-x-1/2"
            style={{
              fontFamily:
                'var(--font-netflix-sans), "Netflix Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
            }}
            aria-live="polite"
          >
            {heroCaptionLines.map((lineText, idx) => (
              <p
                key={`${idx}-${lineText.slice(0, 20)}`}
                className="max-w-[92%] whitespace-pre-line rounded-[3px] bg-black/50 px-2.5 py-0.5 text-sm font-semibold leading-snug text-white sm:text-base lg:text-xl"
                style={{
                  textShadow:
                    "0 2px 5px rgba(0,0,0,0.98), 0 0 14px rgba(0,0,0,0.95), -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
                }}
              >
                {lineText}
              </p>
            ))}
          </div>
        )}

        {/* Mobile prev/next buttons removed — users swipe naturally & see the segment dashes */}

        {/* Netflix Desktop Billboard Prev/Next Arrows */}
        <button
          type="button"
          onClick={() => advanceToSeriesIndex(heroIndex - 1)}
          aria-label="Previous featured series"
          className="absolute top-1/2 left-0 z-30 hidden h-20 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-white opacity-0 transition group-hover/hero:opacity-100 hover:bg-black/50 md:flex"
        >
          <ChevronLeft className="h-8 w-8" />
        </button>
        <button
          type="button"
          onClick={() => advanceToSeriesIndex(heroIndex + 1)}
          aria-label="Next featured series"
          className="absolute top-1/2 right-0 z-30 hidden h-20 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-white opacity-0 transition group-hover/hero:opacity-100 hover:bg-black/50 md:flex"
        >
          <ChevronRight className="h-8 w-8" />
        </button>

        {/* Hero Foreground Container: Mobile Centered Netflix Card vs Desktop/TV Left Netflix Billboard */}
        <div className="hf-tv-hero-body relative z-20 mx-auto flex w-full max-w-[1600px] items-end justify-between gap-4 px-4 pt-16 pb-4 sm:px-8 sm:pb-6 md:pt-20 md:pb-14 lg:px-14 lg:pb-24 [@media(max-height:500px)]:pb-5 [@media(max-height:500px)]:pt-14">
          <div className="flex w-full flex-col items-center text-center md:max-w-xl md:items-start md:text-left">
            {/* Iconic Netflix "[H] SERIES" Lockup + Official Hearts2Hearts Gothic Wordmark */}
            <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
              <HeartflixRibbon className="h-[18px] w-auto sm:h-[22px]" />
              <span className="text-[11px] font-bold tracking-[0.36em] text-[#dcdcdc] uppercase sm:text-xs">
                {isId ? "SERIAL" : "SERIES"}
              </span>
              <span className="text-neutral-500">·</span>
              <img
                src={HEARTSFLIX_BRAND_ASSETS.h2hGothicLogo}
                alt="Hearts2Hearts"
                draggable={false}
                className="h-[16px] w-auto object-contain opacity-95 select-none sm:h-[20px]"
              />
            </div>

            {/* Huge Condensed Display Title */}
            <h1 className="heartflix-display mt-1 text-[42px] leading-[0.94] text-white sm:text-6xl lg:text-[78px]">
              {featuredSeries.title}
            </h1>

            {/* Genre / Metadata Strip */}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-medium text-neutral-200 md:justify-start md:gap-2 md:text-xs">
              <span className="font-bold text-[#46d369]">
                {activeReel.matchBadge}
              </span>
              <span className="text-neutral-400">·</span>
              <span>{featuredSeries.releaseYear}</span>
              <span className="text-neutral-400">·</span>
              <span>
                {featuredSeries.episodes.length} {isId ? "Episode" : "Episodes"}
              </span>
              <span className="hidden text-neutral-400 sm:inline">·</span>
              <span className="hidden sm:inline">{totalRuntime}</span>
              <span className="hidden rounded-xs border border-white/30 px-1 text-[10px] font-semibold text-neutral-200 md:inline">
                {featuredSeries.qualityTag}
              </span>
            </div>

            {/* Desktop Synopsis (Hidden on Mobile just like real Netflix Mobile App) */}
            <p className="mt-3 hidden line-clamp-3 max-w-lg text-sm leading-snug font-normal text-[#e5e5e5] md:block">
              {featuredSeries.description}
            </p>

            {/* Highlight Moment Strip (desktop only, hidden on short landscape phones) */}
            {activeHighlight ? (
              <div className="mt-2.5 hidden max-w-lg items-center gap-2 rounded-[4px] border border-white/15 bg-black/65 px-2.5 py-1.5 text-left text-[11px] text-neutral-200 md:flex [@media(max-height:500px)]:hidden">
                <Flame className="h-3.5 w-3.5 shrink-0 text-[#e50914]" />
                <span className="shrink-0 font-bold text-white tabular-nums">
                  {activeHighlight.timestampLabel}
                </span>
                <span className="min-w-0 flex-1 truncate text-neutral-300">
                  {activeHighlight.quote}
                </span>
                {videoHighlights.length > 1 && (
                  <button
                    type="button"
                    onClick={jumpToNextHighlight}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xs bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white transition hover:bg-[#e50914]"
                    aria-label="Jump to another moment"
                  >
                    <Shuffle className="h-2.5 w-2.5" />
                    <span>Next</span>
                  </button>
                )}
              </div>
            ) : null}

            {/* Continue Watching Quick Pill */}
            {resumeEpisode && latestResume && (
              <Link
                href={`/watch/player/${resumeEpisode.videoId}`}
                onClick={triggerMobilePlayFullscreen}
                className="mt-2.5 hidden items-center gap-2 rounded-[4px] border border-white/20 bg-black/60 px-3 py-1.5 text-[11px] text-neutral-200 transition hover:border-white/50 hover:bg-black/80 md:inline-flex"
              >
                <Clock className="h-3.5 w-3.5 shrink-0 text-[#e50914]" />
                <span>
                  {isId ? "Lanjut" : "Resume"}{" "}
                  <strong className="text-white">
                    {resumeEpisode.seriesTitle}
                    {resumeEpisode.episodeNumber !== undefined
                      ? ` EP.${resumeEpisode.episodeNumber}`
                      : ""}
                  </strong>{" "}
                  · {formatSecondsClock(latestResume.currentTime)} (
                  {formatLastWatchedRelative(latestResume.updatedAt)})
                </span>
              </Link>
            )}

            {/* Mobile Netflix-App Action Row: Full-flex [▶ Play] + [+ My List] + [ⓘ] */}
            <div className="mt-4 flex w-full items-center gap-2.5 md:hidden">
              <Link
                href={`/watch/player/${featuredEpisode.videoId}`}
                onClick={triggerMobilePlayFullscreen}
                className="flex flex-1 items-center justify-center gap-2 rounded-[4px] bg-white py-2.5 text-sm font-bold text-black transition active:scale-[0.98]"
              >
                <Play className="h-4 w-4 fill-black" />
                {primaryLabel}
              </Link>
              <button
                type="button"
                onClick={() => toggleMyList("series", featuredSeries.slug)}
                className="flex flex-1 items-center justify-center gap-2 rounded-[4px] bg-[#2a2a2a] py-2.5 text-sm font-semibold text-white transition active:scale-[0.98]"
              >
                {inMyList ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                {inMyList
                  ? isId
                    ? "Tersimpan"
                    : "Saved"
                  : isId
                    ? "Daftar Saya"
                    : "My List"}
              </button>
              <button
                type="button"
                onClick={() =>
                  openInfoModal(featuredSeries.slug, featuredEpisode.videoId)
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] bg-[#2a2a2a] text-white transition active:scale-95"
                aria-label={isId ? "Info Lainnya" : "More Info"}
              >
                <Info className="h-4 w-4" />
              </button>
            </div>

            {/* Desktop Authentic Netflix Action Row: Solid White Play + Translucent Gray More Info */}
            <div className="mt-5 hidden flex-wrap items-center gap-3 md:flex">
              <Link
                href={`/watch/player/${featuredEpisode.videoId}`}
                onClick={triggerMobilePlayFullscreen}
                className="inline-flex items-center gap-2.5 rounded-[4px] bg-white px-7 py-2.5 text-[16px] font-bold text-black transition hover:bg-white/75 active:scale-95"
              >
                <Play className="h-5 w-5 fill-black" />
                {primaryLabel}
              </Link>

              <button
                type="button"
                onClick={() =>
                  openInfoModal(featuredSeries.slug, featuredEpisode.videoId)
                }
                className="inline-flex cursor-pointer items-center gap-2.5 rounded-[4px] bg-[#6d6d6e]/70 px-6 py-2.5 text-[16px] font-semibold text-white transition hover:bg-[#6d6d6e]/40 active:scale-95"
              >
                <Info className="h-5 w-5" />
                {isId ? "Info Lainnya" : "More Info"}
              </button>

              <button
                type="button"
                onClick={() => toggleMyList("series", featuredSeries.slug)}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white/50 bg-[#2a2a2a]/60 text-white transition hover:border-white active:scale-90"
                aria-label={
                  inMyList ? "Remove series from My List" : "Add series to My List"
                }
                title={inMyList ? "In My List" : "Add to My List"}
              >
                {inMyList ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handleShuffleNow}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-2 border-white/50 bg-[#2a2a2a]/60 text-white transition hover:border-white active:scale-90"
                aria-label="Shuffle preview"
                title="Shuffle"
              >
                <Shuffle className="h-4 w-4" />
              </button>
            </div>

            {/* Minimal Netflix Carousel Segment Dashes */}
            <div
              className="mt-3 flex items-center gap-1.5 md:mt-5"
              role="tablist"
              aria-label="Featured series carousel"
            >
              {heroOrder.map((reel, idx) => {
                const isCurrent = idx === heroIndex;
                const targetSeries = getSeries(reel.seriesSlug);
                return (
                  <button
                    key={reel.seriesSlug}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Switch hero spotlight to ${targetSeries?.title ?? reel.seriesSlug}`}
                    onClick={() => advanceToSeriesIndex(idx)}
                    className={`h-[3px] cursor-pointer transition-all duration-200 ${
                      isCurrent
                        ? "w-7 bg-[#e50914]"
                        : "w-3.5 bg-white/30 hover:bg-white/65"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Right Edge Authentic Netflix CC + Mute Buttons + Flush Maturity Rating Bar */}
          <div className="-mr-8 hidden items-center gap-3 md:flex lg:-mr-14">
            {previewPlaying && shouldRunPreview && (
              <>
                <div className="relative">
                  <button
                    type="button"
                    onClick={toggleHeroCaptions}
                    className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-2.5 text-[11px] font-bold uppercase transition ${
                      heroCaptionsEnabled
                        ? "border-white bg-white text-black hover:bg-neutral-200"
                        : "border-white/70 bg-black/30 text-white hover:border-white hover:bg-white/15"
                    }`}
                    aria-label="Choose hero subtitle language"
                    aria-expanded={heroCaptionMenuOpen}
                    title="Subtitle Language"
                  >
                    <Captions className="h-4 w-4" />
                    <span>{heroCaptionsEnabled ? (heroResolvedLang || heroEffectiveLang) : "CC"}</span>
                  </button>
                  {heroCaptionMenuOpen && (
                    <NetflixQuickCaptionMenu
                      value={settings.captionLang || "auto"}
                      effectiveLang={heroEffectiveLang}
                      onSelect={handleHeroCaptionSelect}
                      className="absolute right-0 bottom-11"
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={toggleHeroMute}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-black/30 text-white transition hover:border-white hover:bg-white/15"
                  aria-label={isMuted ? "Unmute hero preview" : "Mute hero preview"}
                  title={isMuted ? "Unmute preview" : "Mute preview"}
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
              </>
            )}
            <span className="border-l-[3px] border-[#dcdcdc] bg-[#333333]/65 py-1.5 pr-10 pl-3.5 text-xs font-medium tracking-wider text-white uppercase">
              {featuredSeries.maturityRating}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
