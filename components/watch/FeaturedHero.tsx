"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Play, Info, Plus, Check, Volume2, VolumeX, Clock } from "lucide-react";
import {
  ensureYouTubeIframeAPI,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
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

  // Primary featured title: Hearts Chase, or showcase latest continue watching checkpoint cleanly alongside it.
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
    }, 1000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroVisible(entry.isIntersecting);
      },
      { threshold: 0.25 },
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
          // Ignore destroy cleanup error.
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
                setPreviewPlaying(true);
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
          // Ignore destroy cleanup error.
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
      // Ignore YT timing state errors.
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
      className="relative flex min-h-[74vh] w-full items-end overflow-hidden bg-black pt-24 pb-16 sm:min-h-[82vh] sm:pb-24 lg:min-h-[86vh] lg:pb-28"
    >
      {/* Background Image Fallback */}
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

      {/* Active Hero Video Preview Container */}
      <div
        ref={playerHostRef}
        className={`pointer-events-none absolute inset-0 scale-[1.16] transition-opacity duration-700 ${
          previewPlaying && shouldRunPreview ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden="true"
      />

      {/* Cinematic Netflix Vignette & Legibility Gradients */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/65 to-transparent sm:via-[#141414]/50" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/35 to-black/40" />

      {/* Hero Content */}
      <div className="relative z-20 mx-auto flex w-full max-w-[1480px] items-end justify-between gap-6 px-4 sm:px-8 lg:px-12">
        <div className="max-w-xl">
          <div className="flex items-center gap-2.5 text-xs font-bold tracking-[0.22em] text-neutral-200 uppercase">
            <span className="inline-flex h-5 w-5 items-center justify-center rounded-xs bg-[#e50914] text-[11px] font-black text-white">
              H
            </span>
            <span>HEARTFLIX SERIES</span>
          </div>

          <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            {featuredSeries.title}
          </h1>

          {/* Real Netflix Metadata Strip */}
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-300">
            <span className="text-neutral-200">{featuredSeries.releaseYear}</span>
            <span className="rounded border border-white/30 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              {featuredSeries.maturityRating}
            </span>
            <span>{featuredSeries.episodes.length} Episodes</span>
            <span className="text-neutral-500">·</span>
            <span>{totalRuntime}</span>
            <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
              {featuredSeries.qualityTag}
            </span>
            <span className="hidden text-neutral-400 sm:inline">
              · {featuredSeries.genres.join(" · ")}
            </span>
          </div>

          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
            {featuredSeries.description}
          </p>

          {/* Resume Previous Session Callout if user has active Continue Watching history */}
          {resumeEpisode && latestResume && (
            <Link
              href={`/watch/player/${resumeEpisode.videoId}`}
              className="mt-4 inline-flex items-center gap-2.5 rounded border border-white/20 bg-black/55 px-3.5 py-2 text-xs text-neutral-200 backdrop-blur-sm transition hover:border-white/50 hover:bg-black/75"
            >
              <Clock className="h-3.5 w-3.5 shrink-0 text-[#e50914]" />
              <span>
                <strong className="font-semibold text-white">
                  Pick up where you left off:
                </strong>{" "}
                {resumeEpisode.seriesTitle}
                {resumeEpisode.episodeNumber !== undefined
                  ? ` EP.${resumeEpisode.episodeNumber}`
                  : ""}{" "}
                at{" "}
                <span className="font-semibold text-white tabular-nums">
                  {formatSecondsClock(latestResume.currentTime)}
                </span>{" "}
                ({formatLastWatchedRelative(latestResume.updatedAt)})
              </span>
            </Link>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href={`/watch/player/${featuredEpisode.videoId}`}
              className="inline-flex items-center gap-2 rounded bg-white px-6 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200 sm:px-7 sm:py-3 sm:text-base"
            >
              <Play className="h-5 w-5 fill-black" />
              {seriesProgress ? "Resume" : "Play"}
            </Link>

            <button
              type="button"
              onClick={() =>
                openInfoModal(featuredSeries.slug, featuredEpisode.videoId)
              }
              className="inline-flex items-center gap-2 rounded bg-neutral-500/45 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-neutral-500/65 sm:px-6 sm:py-3 sm:text-base"
            >
              <Info className="h-5 w-5" />
              More Info
            </button>

            <button
              type="button"
              onClick={() => toggleMyList("series", featuredSeries.slug)}
              className="inline-flex items-center gap-2 rounded border border-white/30 bg-black/45 px-4 py-2.5 text-sm font-medium text-neutral-100 transition hover:border-white hover:bg-white/15 sm:py-3"
              aria-label={
                inMyList ? "Remove series from My List" : "Add series to My List"
              }
            >
              {inMyList ? (
                <>
                  <Check className="h-4 w-4" /> My List
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> My List
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Side Mute/Unmute Preview + Category Badge */}
        <div className="hidden items-center gap-3 sm:flex">
          {previewPlaying && shouldRunPreview && (
            <button
              type="button"
              onClick={toggleHeroMute}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white backdrop-blur-sm transition hover:border-white hover:bg-white/15"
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
          <span className="border-l-2 border-white/70 bg-black/50 px-3 py-1 text-xs font-semibold tracking-wider text-neutral-200 uppercase">
            {featuredSeries.maturityRating} · {featuredSeries.category}
          </span>
        </div>
      </div>
    </section>
  );
}
