"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Play, Plus, Check, X, ArrowUpRight, Eye } from "lucide-react";
import { getWatchCastMember } from "@/lib/watch/cast";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { HeartflixLogo } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";
import {
  formatDurationVerbose,
  formatLastWatchedRelative,
  formatReleaseDate,
  formatRemainingTime,
  formatSecondsClock,
  getSeriesTotalSeconds,
} from "./watch-helpers";

export function SeriesInfoModal() {
  const {
    infoModal,
    closeInfoModal,
    getSeries,
    getEpisode,
    isInMyList,
    toggleMyList,
    isWatched,
    toggleWatched,
    getProgressForVideo,
    openCastModal,
  } = useWatch();
  const [selectedCollection, setSelectedCollection] = useState<string>("all");

  useEffect(() => {
    if (!infoModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeInfoModal();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [infoModal, closeInfoModal]);

  const series = infoModal ? getSeries(infoModal.seriesSlug) : undefined;
  const highlightedEpisode = infoModal?.episodeVideoId
    ? getEpisode(infoModal.episodeVideoId)
    : undefined;

  const collections = useMemo(() => {
    if (!series) return [];
    const set = new Set<string>();
    for (const ep of series.episodes) {
      if (ep.collection) set.add(ep.collection);
    }
    return Array.from(set);
  }, [series]);

  const activeCollection =
    selectedCollection !== "all" && collections.includes(selectedCollection)
      ? selectedCollection
      : "all";

  const visibleEpisodes = useMemo(() => {
    if (!series) return [];
    if (activeCollection === "all") return series.episodes;
    return series.episodes.filter((ep) => ep.collection === activeCollection);
  }, [series, activeCollection]);

  if (!infoModal || !series) return null;

  const heroEp = highlightedEpisode ?? series.episodes[0];
  const savedSeries = isInMyList("series", series.slug);
  const totalSeriesRuntime = formatDurationVerbose(
    getSeriesTotalSeconds(series.episodes),
  );

  const resumeCandidate = series.episodes
    .map((ep) => ({ ep, progress: getProgressForVideo(ep.videoId) }))
    .filter((entry) => entry.progress !== undefined)
    .sort(
      (a, b) => (b.progress?.updatedAt ?? 0) - (a.progress?.updatedAt ?? 0),
    )[0];

  const primaryPlayEpisode =
    highlightedEpisode ?? resumeCandidate?.ep ?? series.episodes[0];
  const primaryProgress = primaryPlayEpisode
    ? getProgressForVideo(primaryPlayEpisode.videoId)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/80 px-3 py-6 backdrop-blur-sm sm:px-6 sm:py-10"
      onClick={closeInfoModal}
      role="dialog"
      aria-modal="true"
      aria-label={`${series.title} details`}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-lg bg-[#181818] text-neutral-100 shadow-2xl ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner */}
        <div className="relative aspect-video max-h-[420px] w-full overflow-hidden bg-black">
          <img
            src={`https://i.ytimg.com/vi/${heroEp?.videoId ?? series.heroVideoId}/maxresdefault.jpg`}
            onError={(e) => {
              const target = e.currentTarget;
              const fallback = `https://i.ytimg.com/vi/${heroEp?.videoId ?? series.heroVideoId}/hqdefault.jpg`;
              if (target.src !== fallback) target.src = fallback;
            }}
            alt={series.title}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/45 to-black/25" />

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeInfoModal();
            }}
            className="absolute top-3 right-3 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-black/80 text-white ring-1 ring-white/30 backdrop-blur-sm touch-manipulation transition hover:bg-white hover:text-black active:scale-90 sm:top-4 sm:right-4"
            aria-label="Close details"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute right-6 bottom-6 left-6 sm:right-10 sm:bottom-8 sm:left-10">
            <div className="flex items-center gap-2">
              <HeartflixLogo className="h-3.5 w-auto" />
              <span className="text-[11px] font-bold tracking-[0.2em] text-neutral-300 uppercase">
                · {series.category}
              </span>
            </div>
            <h2 className="heartflix-display mt-1.5 text-3xl text-white sm:text-5xl">
              {series.title}
            </h2>
            {series.nativeTitle && (
              <p className="mt-0.5 text-sm font-medium text-neutral-300">
                {series.nativeTitle}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {primaryPlayEpisode && (
                <Link
                  href={`/watch/player/${primaryPlayEpisode.videoId}`}
                  onClick={closeInfoModal}
                  className="inline-flex items-center gap-2 rounded bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
                >
                  <Play className="h-4 w-4 fill-black" />
                  {primaryProgress ? "Resume" : "Play"}
                  {primaryPlayEpisode.episodeNumber !== undefined
                    ? ` EP.${primaryPlayEpisode.episodeNumber}`
                    : ""}
                </Link>
              )}

              <button
                type="button"
                onClick={() => toggleMyList("series", series.slug)}
                className="inline-flex items-center gap-2 rounded border border-white/35 bg-black/45 px-4 py-2.5 text-sm font-medium text-white transition hover:border-white hover:bg-white/15"
              >
                {savedSeries ? (
                  <>
                    <Check className="h-4 w-4" /> In My List
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> My List
                  </>
                )}
              </button>

              <Link
                href={`/watch/series/${series.slug}`}
                onClick={closeInfoModal}
                className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-black/35 px-4 py-2.5 text-sm font-medium text-neutral-200 transition hover:border-white/50 hover:text-white"
              >
                Full Series Page
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Netflix Two-Column Metadata Grid */}
        <div className="px-6 pt-3 pb-6 sm:px-10">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3 md:col-span-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-300">
                <span className="font-semibold text-white">
                  {series.releaseYear}
                </span>
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {series.maturityRating}
                </span>
                <span>{series.episodes.length} Episodes</span>
                <span>·</span>
                <span>{totalSeriesRuntime}</span>
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] text-neutral-200">
                  {series.qualityTag}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-neutral-200">
                {highlightedEpisode?.description || series.description}
              </p>
            </div>

            <div className="space-y-2.5 text-xs text-neutral-400">
              <div>
                <span className="text-neutral-500">Cast: </span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {series.cast.map((name) => {
                    const cast = getWatchCastMember(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => openCastModal(name)}
                        className="inline-flex items-center gap-1 rounded-xs bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-neutral-100 transition hover:bg-white/25 hover:text-white active:scale-95"
                      >
                        {cast?.emoji && <span>{cast.emoji}</span>}
                        <span>{name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p>
                <span className="text-neutral-500">Genres: </span>
                <span className="text-neutral-200">
                  {series.genres.join(", ")}
                </span>
              </p>
              <p>
                <span className="text-neutral-500">Audio &amp; Subtitles: </span>
                <span className="text-neutral-200">
                  {series.audioSubtitleInfo}
                </span>
              </p>
            </div>
          </div>

          {/* Episode List Header */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h3 className="text-lg font-semibold text-white">Episodes</h3>
            {collections.length > 1 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCollection("all")}
                  className={`rounded-sm px-3 py-1 text-xs font-medium transition ${
                    activeCollection === "all"
                      ? "bg-white text-black"
                      : "bg-white/10 text-neutral-300 hover:bg-white/20"
                  }`}
                >
                  All ({series.episodes.length})
                </button>
                {collections.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setSelectedCollection(col)}
                    className={`rounded-sm px-3 py-1 text-xs font-medium transition ${
                      activeCollection === col
                        ? "bg-white text-black"
                        : "bg-white/10 text-neutral-300 hover:bg-white/20"
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Episodes Rows */}
          <div className="mt-3 max-h-[380px] divide-y divide-white/10 overflow-y-auto pr-1">
            {visibleEpisodes.map((ep, idx) => {
              const epProgress = getProgressForVideo(ep.videoId);
              const done = isWatched(ep.videoId);
              const progressPct =
                epProgress && epProgress.durationSeconds > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (epProgress.currentTime / epProgress.durationSeconds) *
                          100,
                      ),
                    )
                  : 0;
              const dateLabel = formatReleaseDate(ep.publishedAt);
              const isHighlighted = highlightedEpisode?.videoId === ep.videoId;

              return (
                <div
                  key={ep.videoId}
                  className={`group flex flex-col gap-3 rounded-md p-3 transition sm:flex-row sm:items-center ${
                    isHighlighted
                      ? "bg-white/10 ring-1 ring-white/25"
                      : "hover:bg-white/5"
                  }`}
                >
                  <span className="hidden w-7 shrink-0 text-center text-sm font-semibold text-neutral-400 tabular-nums sm:block">
                    {ep.episodeNumber !== undefined ? ep.episodeNumber : idx + 1}
                  </span>

                  <Link
                    href={`/watch/player/${ep.videoId}`}
                    onClick={closeInfoModal}
                    className="relative aspect-video w-full shrink-0 overflow-hidden rounded bg-black sm:w-36"
                  >
                    <img
                      src={ep.thumbnailFallback}
                      alt={ep.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                      <Play className="h-6 w-6 fill-white text-white" />
                    </span>
                    {progressPct > 0 && (
                      <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                        <span
                          className="block h-full bg-[#e50914]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </span>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/watch/player/${ep.videoId}`}
                        onClick={closeInfoModal}
                        className="line-clamp-2 text-sm font-medium text-white hover:underline"
                      >
                        {ep.title}
                      </Link>
                      <span className="shrink-0 text-xs text-neutral-400 tabular-nums">
                        {ep.duration}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                      {ep.collection && <span>{ep.collection}</span>}
                      {dateLabel && <span>· {dateLabel}</span>}
                      {epProgress && (
                        <span className="font-medium text-neutral-200">
                          · Paused at {formatSecondsClock(epProgress.currentTime)}{" "}
                          ({formatRemainingTime(epProgress.currentTime, epProgress.durationSeconds)},{" "}
                          {formatLastWatchedRelative(epProgress.updatedAt)})
                        </span>
                      )}
                      {!epProgress && done && (
                        <span className="font-medium text-emerald-300">
                          · Watched
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleWatched(ep.videoId)}
                        className="ml-auto inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-neutral-400 hover:bg-white/10 hover:text-white"
                      >
                        <Eye className="h-3 w-3" />
                        {done ? "Watched" : "Mark watched"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
