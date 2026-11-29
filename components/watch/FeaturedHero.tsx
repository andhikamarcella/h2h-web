"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Info, Plus, Check, Volume2, VolumeX, Clock } from "lucide-react";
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

export function FeaturedHero() {
  const {
    series,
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

  const featuredSeries = series[0];
  const featuredEpisode =
    getEpisode(featuredSeries.heroVideoId) ?? featuredSeries.episodes[0];

  const latestResume =
    hydrated && continueWatching.length > 0 ? continueWatching[0] : undefined;
  const resumeEpisode = latestResume
    ? getEpisode(latestResume.videoId)
    : undefined;

  const heroRef = useRef<HTMLElement | null>(null);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);

  const [imgSrc, setImgSrc] = useState(featuredEpisode.thumbnail);
  const [heroVisible, setHeroVisible] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [pageSettled, setPageSettled] = useState(false);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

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
    }, 650);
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

  useEffect(() => {
    if (!settings.heroPreview || !pageSettled) {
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

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(container, {
          videoId: featuredEpisode.videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            playsinline: 1,
            rel: 0,
            loop: 1,
            playlist: featuredEpisode.videoId,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            start: 18,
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
              evt.target.mute();
              evt.target.playVideo();
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                window.setTimeout(() => {
                  if (!cancelled) setPreviewPlaying(true);
                }, 550);
              } else if (evt.data === 0 || evt.data === 2) {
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
  }, [featuredEpisode.videoId, settings.heroPreview, pageSettled]);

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
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    } catch {
      // Ignore mute toggle error.
    }
  };

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[78vh] w-full items-end overflow-hidden bg-black pt-20 pb-20 sm:min-h-[86vh] sm:pb-28 lg:h-[90vh] lg:max-h-[920px] lg:pb-32"
    >
      {/* Full-bleed poster backdrop fallback */}
      <img
        src={imgSrc}
        alt={featuredSeries.title}
        onError={() => {
          if (imgSrc !== featuredEpisode.thumbnailFallback) {
            setImgSrc(featuredEpisode.thumbnailFallback);
          }
        }}
        className="absolute inset-0 h-full w-full scale-[1.03] object-cover object-center"
      />

      {/* True 16:9 edge-to-edge full-screen cover video preview (zero black bars) */}
      <div
        className={`pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700 ${
          previewPlaying && shouldRunPreview ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      >
        <div
          ref={playerHostRef}
          className="absolute top-1/2 left-1/2 h-[max(100%,calc(100vw*0.5625))] w-[max(100%,calc(100vh*1.78))] -translate-x-1/2 -translate-y-1/2 scale-[1.02]"
        />
      </div>

      {/* Netflix Left + Bottom Scrim Vignettes */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141414]/95 via-[#141414]/45 to-transparent sm:via-[#141414]/35" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/25 to-black/35" />

      {/* Compact Netflix Hero Content */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1520px] items-end justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="max-w-lg sm:max-w-xl">
          <div className="flex items-center gap-2.5">
            <HeartflixLogo className="h-[18px] w-auto drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] sm:h-[22px]" />
            <span className="h-3.5 w-[1.5px] bg-white/40" aria-hidden="true" />
            <span className="text-[11px] font-bold tracking-[0.3em] text-neutral-200 uppercase drop-shadow">
              SERIES
            </span>
          </div>

          <h1 className="heartflix-display mt-1.5 text-5xl leading-[0.95] text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)] sm:text-7xl lg:text-[78px]">
            {featuredSeries.title}
          </h1>

          {/* Compact Metadata Line */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-200">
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
            {featuredSeries.description}
          </p>

          {resumeEpisode && latestResume && (
            <Link
              href={`/watch/player/${resumeEpisode.videoId}`}
              className="mt-3 inline-flex items-center gap-2 rounded-sm border border-white/20 bg-black/55 px-3 py-1.5 text-[11px] text-neutral-200 backdrop-blur-xs transition hover:border-white/50 hover:bg-black/75"
            >
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#e50914]" />
              <span>
                Resume{" "}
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
              className="inline-flex items-center gap-2 rounded-[4px] bg-white px-5 py-2 text-sm font-bold text-black transition hover:bg-white/80 sm:px-6 sm:py-2.5 sm:text-base"
            >
              <Play className="h-4 w-4 fill-black sm:h-5 sm:w-5" />
              {seriesProgress ? "Resume" : "Play"}
            </Link>

            <button
              type="button"
              onClick={() =>
                openInfoModal(featuredSeries.slug, featuredEpisode.videoId)
              }
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#6d6d6e]/70 px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#6d6d6e]/50 sm:px-5 sm:py-2.5 sm:text-base"
            >
              <Info className="h-4 w-4 sm:h-5 sm:w-5" />
              More Info
            </button>

            <button
              type="button"
              onClick={() => toggleMyList("series", featuredSeries.slug)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/45 bg-black/45 text-white transition hover:border-white hover:bg-white/15 sm:h-10 sm:w-10"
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
          </div>
        </div>

        {/* Right Side Netflix Mute/Unmute + Age Badge Strip */}
        <div className="-mr-4 hidden items-center gap-3 sm:-mr-8 sm:flex lg:-mr-12">
          {previewPlaying && shouldRunPreview && (
            <button
              type="button"
              onClick={toggleHeroMute}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/50 bg-black/40 text-white backdrop-blur-xs transition hover:border-white hover:bg-white/15"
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
