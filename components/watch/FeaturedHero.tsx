"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Play,
  Info,
  Plus,
  Check,
  Volume2,
  VolumeX,
  Clock,
  ChevronLeft,
  ChevronRight,
  Film,
  Shuffle,
} from "lucide-react";
import {
  buildDynamicHeroReels,
  HERO_SERIES_REELS,
  pickStarterVideoId,
  type HeroSeriesReel,
} from "@/lib/watch/hero-trailers";
import { SERIES_VIBES } from "@/lib/watch/series-vibes";
import {
  ensureYouTubeIframeAPI,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { HeartflixLogo } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";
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

export function FeaturedHero() {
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
    activePreviewId,
    hydrated,
  } = useWatch();

  // SSR deterministic default, immediately rebuilt into fresh random live reels on mount & catalog sync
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
  const [pageSettled, setPageSettled] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const isMutedRef = useRef(true);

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
  const vibe = SERIES_VIBES[featuredSeries.slug];

  const [failedThumbUrl, setFailedThumbUrl] = useState<string | null>(null);
  const imgSrc =
    failedThumbUrl === activeCutEpisode.thumbnail
      ? activeCutEpisode.thumbnailFallback
      : activeCutEpisode.thumbnail;

  // Build fresh non-repeating randomized reels from live series & newest episodes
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

  // Randomize on mount & re-seed when live YouTube catalog syncs newer episodes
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

  // Record every shown cut so subsequent loops never keep repeating the same fixed clips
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
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const timer = window.setTimeout(() => {
      setPageSettled(true);
    }, 900);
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

  const shouldRunPreview =
    settings.heroPreview &&
    pageSettled &&
    heroVisible &&
    tabVisible &&
    !cardPreviewClaimed;

  const advanceToSeriesIndex = useCallback(
    (nextIndex: number) => {
      setCutTransitioning(true);
      setPreviewPlaying(false);
      window.setTimeout(() => {
        if (nextIndex >= heroOrder.length || nextIndex < 0) {
          // Reshuffle with completely fresh episodes & timestamps instead of looping old ones
          rebuildFreshReels(featuredSeries.slug);
          window.setTimeout(() => setCutTransitioning(false), 260);
          return;
        }
        const targetReel = heroOrder[nextIndex];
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
        setHeroIndex(nextIndex);
        setCutIndex(0);
        window.setTimeout(() => setCutTransitioning(false), 260);
      }, 220);
    },
    [featuredSeries.slug, heroOrder, rebuildFreshReels],
  );

  const handleShuffleNow = () => {
    setCutTransitioning(true);
    setPreviewPlaying(false);
    window.setTimeout(() => {
      rebuildFreshReels(featuredSeries.slug);
      window.setTimeout(() => setCutTransitioning(false), 240);
    }, 180);
  };

  // Mount YouTube player cleanly whenever featured series/initial cut swaps
  const firstCutOfReel = activeReel.cuts[0];
  useEffect(() => {
    if (!settings.heroPreview || !pageSettled || !firstCutOfReel) {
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
              evt.target.playVideo();
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                window.setTimeout(() => {
                  if (!cancelled) {
                    setCutTransitioning(false);
                    setPreviewPlaying(true);
                  }
                }, 420);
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
    settings.heroPreview,
    pageSettled,
  ]);

  // Execute randomized multi-cut jumps across live highlight clips & non-looping rotation
  useEffect(() => {
    if (!shouldRunPreview || !activeCut) return;

    const cutDuration = activeCut.durationMs || 5800;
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
          window.setTimeout(() => setCutTransitioning(false), 380);
        }, 200);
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
        ? `Resume EP.${featuredEpisode.episodeNumber}`
        : "Resume";
    }
    return featuredEpisode.episodeNumber !== undefined
      ? `Play EP.${featuredEpisode.episodeNumber}`
      : "Play";
  }, [seriesProgress, featuredEpisode.episodeNumber]);

  return (
    <section
      ref={heroRef}
      aria-label="Featured Heartflix Spotlight"
      className="group/hero relative flex min-h-[78vh] w-full items-end overflow-hidden bg-black pt-20 pb-20 sm:min-h-[86vh] sm:pb-28 lg:h-[90vh] lg:max-h-[920px] lg:pb-32"
    >
      {/* Full-bleed poster backdrop fallback + cross-cut cinema veil */}
      <img
        key={imgSrc}
        src={imgSrc}
        alt={featuredSeries.title}
        onError={() => {
          if (failedThumbUrl !== activeCutEpisode.thumbnail) {
            setFailedThumbUrl(activeCutEpisode.thumbnail);
          }
        }}
        className="absolute inset-0 h-full w-full scale-[1.02] object-cover object-center transition-opacity duration-500"
      />

      {/* True 16:9 edge-to-edge trailer cut player */}
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500 ${
          previewPlaying && shouldRunPreview && !cutTransitioning
            ? "opacity-100"
            : "opacity-0"
        }`}
        aria-hidden="true"
      >
        <div
          ref={playerHostRef}
          className="absolute top-1/2 left-1/2 h-[max(100%,calc(100vw*0.5625))] w-[max(100%,calc(100vh*1.78))] -translate-x-1/2 -translate-y-1/2 scale-[1.02] [&_iframe]:pointer-events-none"
        />
      </div>

      {/* Netflix Left + Bottom Scrim Vignettes */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141414]/96 via-[#141414]/50 to-transparent sm:via-[#141414]/38" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/30 to-black/35" />

      {/* Subtle Netflix Desktop Billboard Prev/Next Arrows */}
      <button
        type="button"
        onClick={() => advanceToSeriesIndex(heroIndex - 1)}
        aria-label="Previous featured series"
        className="absolute top-1/2 left-2 z-30 hidden h-12 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-black/35 text-white opacity-0 backdrop-blur-xs transition group-hover/hero:opacity-100 hover:bg-black/70 md:flex"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        type="button"
        onClick={() => advanceToSeriesIndex(heroIndex + 1)}
        aria-label="Next featured series"
        className="absolute top-1/2 right-2 z-30 hidden h-12 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-sm bg-black/35 text-white opacity-0 backdrop-blur-xs transition group-hover/hero:opacity-100 hover:bg-black/70 md:flex"
      >
        <ChevronRight className="h-6 w-6" />
      </button>

      {/* Compact Netflix Hero Content */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1520px] items-end justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="max-w-lg sm:max-w-xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <HeartflixLogo className="h-[18px] w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:h-[22px]" />
            <span className="h-3.5 w-[1.5px] bg-white/40" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-[0.3em] text-neutral-200 uppercase drop-shadow">
              SERIES
            </span>
            <span className="inline-flex items-center gap-1 rounded-xs bg-black/60 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-neutral-200 backdrop-blur-xs">
              <Film className="h-2.5 w-2.5 text-[#e50914]" />
              Random Clip {cutIndex + 1}/{activeReel.cuts.length} ·{" "}
              {activeCut?.label ?? featuredSeries.title}
            </span>
          </div>

          <h1 className="heartflix-display mt-1.5 text-5xl leading-[0.95] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.75)] sm:text-7xl lg:text-[78px]">
            {featuredSeries.title}
          </h1>

          {/* Authentic Netflix Metadata Line */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-200">
            <span className="font-bold text-[#46d369]">
              {activeReel.matchBadge}
            </span>
            <span className="font-semibold text-white">
              {featuredSeries.releaseYear}
            </span>
            <span className="rounded-xs border border-white/35 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {featuredSeries.maturityRating}
            </span>
            <span>{featuredSeries.episodes.length} Episodes</span>
            <span className="text-neutral-400">·</span>
            <span>{totalRuntime}</span>
            <span className="rounded-xs border border-white/25 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
              {featuredSeries.qualityTag}
            </span>
          </div>

          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-neutral-200 drop-shadow sm:line-clamp-3 sm:text-sm">
            {vibe ? `${vibe.funnyHook} ` : ""}
            {featuredSeries.description}
          </p>

          {resumeEpisode && latestResume && (
            <Link
              href={`/watch/player/${resumeEpisode.videoId}`}
              onClick={triggerMobilePlayFullscreen}
              className="mt-3 inline-flex items-center gap-2 rounded-sm border border-white/20 bg-black/55 px-3 py-1.5 text-[11px] text-neutral-200 backdrop-blur-xs transition hover:border-white/50 hover:bg-black/75"
            >
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#e50914]" />
              <span>
                Continue{" "}
                <strong className="text-white">
                  {resumeEpisode.seriesTitle}
                  {resumeEpisode.episodeNumber !== undefined
                    ? ` EP.${resumeEpisode.episodeNumber}`
                    : ""}
                </strong>{" "}
                at{" "}
                <strong className="text-white tabular-nums">
                  {formatSecondsClock(latestResume.currentTime)}
                </strong>{" "}
                ({formatLastWatchedRelative(latestResume.updatedAt)})
              </span>
            </Link>
          )}

          {/* Netflix Action Buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Link
              href={`/watch/player/${featuredEpisode.videoId}`}
              onClick={triggerMobilePlayFullscreen}
              className="inline-flex items-center gap-2 rounded-[4px] bg-white px-5 py-2 text-sm font-bold text-black transition hover:bg-white/80 active:scale-95 sm:px-6 sm:py-2.5 sm:text-base"
            >
              <Play className="h-4 w-4 fill-black sm:h-5 sm:w-5" />
              {primaryLabel}
            </Link>

            <button
              type="button"
              onClick={() =>
                openInfoModal(featuredSeries.slug, featuredEpisode.videoId)
              }
              className="inline-flex cursor-pointer items-center gap-2 rounded-[4px] bg-[#6d6d6e]/75 px-4 py-2 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-[#6d6d6e]/55 active:scale-95 sm:px-5 sm:py-2.5 sm:text-base"
            >
              <Info className="h-4 w-4 sm:h-5 sm:w-5" />
              More Info
            </button>

            <button
              type="button"
              onClick={() => toggleMyList("series", featuredSeries.slug)}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-black/45 text-white transition hover:border-white hover:bg-white/15 active:scale-90 sm:h-10 sm:w-10"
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
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-black/45 text-white transition hover:border-white hover:bg-white/15 active:scale-90 sm:h-10 sm:w-10"
              aria-label="Shuffle random series and episode preview"
              title="Shuffle random preview"
            >
              <Shuffle className="h-4 w-4" />
            </button>

            {/* Mobile Mute/Unmute right next to actions */}
            {previewPlaying && shouldRunPreview && (
              <button
                type="button"
                onClick={toggleHeroMute}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-black/45 text-white transition hover:border-white hover:bg-white/15 sm:hidden"
                aria-label={isMuted ? "Unmute hero preview" : "Mute hero preview"}
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </button>
            )}
          </div>

          {/* Interactive Mobile & Desktop Carousel Segment Indicators */}
          <div className="mt-4 flex items-center gap-1.5" role="tablist" aria-label="Featured series carousel">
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
                  className={`h-1 cursor-pointer rounded-full transition-all duration-300 ${
                    isCurrent
                      ? "w-8 bg-[#e50914] shadow-[0_0_8px_rgba(229,9,20,0.8)]"
                      : "w-4 bg-white/30 hover:bg-white/65"
                  }`}
                />
              );
            })}
            <button
              type="button"
              onClick={() => advanceToSeriesIndex(heroIndex + 1)}
              className="ml-2 cursor-pointer text-[10px] font-semibold tracking-wider text-neutral-400 uppercase transition hover:text-white"
            >
              Next Series →
            </button>
          </div>
        </div>

        {/* Right Side Netflix Mute/Unmute + Age Badge Strip */}
        <div className="-mr-4 hidden items-center gap-3 sm:-mr-8 sm:flex lg:-mr-12">
          {previewPlaying && shouldRunPreview && (
            <button
              type="button"
              onClick={toggleHeroMute}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/50 bg-black/40 text-white backdrop-blur-xs transition hover:border-white hover:bg-white/15"
              aria-label={isMuted ? "Unmute hero preview" : "Mute hero preview"}
              title={isMuted ? "Unmute preview" : "Mute preview"}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          )}
          <span className="border-l-[3px] border-neutral-200 bg-[#333333]/75 py-1.5 pr-8 pl-3 text-xs font-semibold tracking-wider text-neutral-100 uppercase">
            {featuredSeries.maturityRating}
          </span>
        </div>
      </div>
    </section>
  );
}
