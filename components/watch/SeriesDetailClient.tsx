"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Play,
  Plus,
  Check,
  ExternalLink,
  ArrowUpDown,
  ArrowLeft,
  Clock,
  Eye,
} from "lucide-react";
import { sortEpisodesNumerically } from "@/lib/watch/catalog";
import { getWatchCastMember } from "@/lib/watch/cast";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { HeartflixLogo } from "./HeartflixLogo";
import { NetflixRateButton, RatingScoreBadge } from "./NetflixRateButton";
import { useRatings } from "./RatingsContext";
import { useWatch } from "./WatchContext";
import {
  formatDurationVerbose,
  formatLastWatchedRelative,
  formatReleaseDate,
  formatRemainingTime,
  formatSecondsClock,
  getSeriesTotalSeconds,
} from "./watch-helpers";

export function SeriesDetailClient({ slug }: { slug: string }) {
  const {
    getSeries,
    isInMyList,
    toggleMyList,
    isWatched,
    toggleWatched,
    getProgressForVideo,
    openCastModal,
    reactionsByVideo,
    hasReacted,
    addReaction,
  } = useWatch();
  const { getAggregatedSummary, getSummary } = useRatings();

  const [selectedCollection, setSelectedCollection] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const series = getSeries(slug);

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

  const displayedEpisodes = useMemo(() => {
    if (!series) return [];
    const base =
      activeCollection === "all"
        ? series.episodes
        : series.episodes.filter((ep) => ep.collection === activeCollection);
    return sortEpisodesNumerically(base, sortOrder);
  }, [series, activeCollection, sortOrder]);

  if (!series) return null;

  const seriesRating = getAggregatedSummary(
    `series:${series.slug}`,
    series.episodes.map((ep) => `video:${ep.videoId}`),
  );
  const savedSeries = isInMyList("series", series.slug);
  const totalSeriesRuntime = formatDurationVerbose(
    getSeriesTotalSeconds(series.episodes),
  );
  const watchedCount = series.episodes.filter((ep) =>
    isWatched(ep.videoId),
  ).length;

  const resumeCandidate = series.episodes
    .map((ep) => ({ ep, progress: getProgressForVideo(ep.videoId) }))
    .filter((entry) => entry.progress !== undefined)
    .sort(
      (a, b) => (b.progress?.updatedAt ?? 0) - (a.progress?.updatedAt ?? 0),
    )[0];

  const primaryEpisode = resumeCandidate?.ep ?? series.episodes[0];
  const isResuming = Boolean(resumeCandidate);

  return (
    <div className="min-h-screen bg-[#141414]">
      {/* Large Cinematic Series Banner */}
      <section className="relative flex min-h-[62vh] w-full items-end overflow-hidden bg-black pt-24 pb-12 sm:min-h-[70vh] sm:pb-16">
        <img
          src={`https://i.ytimg.com/vi/${series.heroVideoId}/maxresdefault.jpg`}
          onError={(e) => {
            const fallback = `https://i.ytimg.com/vi/${series.heroVideoId}/hqdefault.jpg`;
            if (e.currentTarget.src !== fallback) {
              e.currentTarget.src = fallback;
            }
          }}
          alt={series.title}
          className="absolute inset-0 h-full w-full scale-[1.02] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414] via-[#141414]/75 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/45 to-black/35" />

        <div className="relative z-10 mx-auto w-full max-w-[1480px] px-4 sm:px-8 lg:px-12">
          <Link
            href="/watch/series"
            className="mb-5 inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Series
          </Link>

          <div className="flex items-center gap-2">
            <HeartflixLogo className="h-3.5 w-auto" />
            <span className="text-[11px] font-bold tracking-[0.22em] text-neutral-300 uppercase">
              · {series.category}
            </span>
          </div>

          <h1 className="heartflix-display mt-2 text-4xl text-white sm:text-6xl lg:text-7xl">
            {series.title}
          </h1>

          {series.nativeTitle && (
            <p className="mt-1.5 text-sm font-medium text-neutral-300 sm:text-base">
              {series.nativeTitle}
            </p>
          )}

          {/* Netflix Metadata Row */}
          <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs font-medium text-neutral-300">
            <RatingScoreBadge summary={seriesRating} />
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
            <span>·</span>
            <span className="text-neutral-300">{series.audioSubtitleInfo}</span>
            {watchedCount > 0 && (
              <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                {watchedCount} / {series.episodes.length} Watched
              </span>
            )}
          </div>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-200 sm:text-base">
            {series.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-neutral-400">
            <span className="text-neutral-500">Genres:</span>{" "}
            <span className="text-neutral-300">{series.genres.join(" · ")}</span>
            <span className="px-1 text-neutral-600">|</span>
            <span className="text-neutral-500">Cast:</span>
            {series.cast.map((name) => {
              const cast = getWatchCastMember(name);
              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => openCastModal(name)}
                  className="inline-flex items-center gap-1 rounded-xs bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-neutral-100 transition hover:bg-white/25 active:scale-95"
                >
                  {cast?.emoji && <span>{cast.emoji}</span>}
                  <span>{name}</span>
                </button>
              );
            })}
          </div>

          {/* Resume Session Checkpoint Banner */}
          {resumeCandidate && resumeCandidate.progress && (
            <div className="mt-4 inline-flex flex-wrap items-center gap-2 rounded border border-white/20 bg-black/60 px-3.5 py-2 text-xs text-neutral-200 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-[#e50914]" />
              <span>
                Last watched{" "}
                <strong className="text-white">
                  {formatLastWatchedRelative(resumeCandidate.progress.updatedAt)}
                </strong>
                : paused{" "}
                {resumeCandidate.ep.episodeNumber !== undefined
                  ? `EP.${resumeCandidate.ep.episodeNumber}`
                  : resumeCandidate.ep.title}{" "}
                at{" "}
                <strong className="text-white tabular-nums">
                  {formatSecondsClock(resumeCandidate.progress.currentTime)}
                </strong>
              </span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {primaryEpisode && (
              <Link
                href={`/watch/player/${primaryEpisode.videoId}`}
                onClick={() => triggerMobilePlayFullscreen()}
                className="inline-flex items-center gap-2 rounded bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-neutral-200"
              >
                <Play className="h-4 w-4 fill-black" />
                {isResuming
                  ? `Resume${primaryEpisode.episodeNumber !== undefined ? ` EP.${primaryEpisode.episodeNumber}` : ""}`
                  : "Start Watching"}
              </Link>
            )}

            <button
              type="button"
              onClick={() => toggleMyList("series", series.slug)}
              className="inline-flex items-center gap-2 rounded border border-white/35 bg-black/45 px-5 py-3 text-sm font-medium text-white transition hover:border-white hover:bg-white/15"
            >
              {savedSeries ? (
                <>
                  <Check className="h-4 w-4" /> In My List
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Add to My List
                </>
              )}
            </button>

            <NetflixRateButton
              targetKey={`series:${series.slug}`}
              variant="pill"
              align="left"
            />

            {series.playlistIds.map((pl) => (
              <a
                key={pl.id}
                href={`https://www.youtube.com/playlist?list=${pl.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-white/20 bg-black/35 px-4 py-3 text-xs font-medium text-neutral-200 transition hover:border-white/50 hover:text-white"
              >
                {series.playlistIds.length > 1
                  ? `${pl.label} Playlist`
                  : "YouTube Playlist"}
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Episode Browser */}
      <section className="mx-auto max-w-[1480px] px-4 pt-4 pb-20 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl font-semibold text-white">
              Episodes{" "}
              <span className="ml-1 text-sm font-normal text-neutral-400">
                ({displayedEpisodes.length})
              </span>
            </h2>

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

          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))
            }
            className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-white/35 hover:text-white"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sortOrder === "asc"
              ? "Episode Order: Ascending"
              : "Episode Order: Latest First"}
          </button>
        </div>

        <div className="mt-4 divide-y divide-white/10">
          {displayedEpisodes.map((ep, idx) => {
            const epProgress = getProgressForVideo(ep.videoId);
            const done = isWatched(ep.videoId);
            const pct =
              epProgress && epProgress.durationSeconds > 0
                ? Math.min(
                    100,
                    Math.max(
                      3,
                      Math.round(
                        (epProgress.currentTime / epProgress.durationSeconds) *
                          100,
                      ),
                    ),
                  )
                : 0;
            const dateStr = formatReleaseDate(ep.publishedAt);
            const savedEp = isInMyList("episode", ep.videoId);

            return (
              <article
                key={ep.videoId}
                className="group flex flex-col gap-4 py-4 transition hover:bg-white/[0.03] sm:flex-row sm:items-center sm:px-3"
              >
                <div className="hidden w-10 shrink-0 text-center text-base font-semibold text-neutral-500 tabular-nums sm:block">
                  {ep.episodeNumber !== undefined ? ep.episodeNumber : idx + 1}
                </div>

                <Link
                  href={`/watch/player/${ep.videoId}`}
                  onClick={() => triggerMobilePlayFullscreen()}
                  className="relative aspect-video w-full shrink-0 overflow-hidden rounded bg-black sm:w-56"
                >
                  <img
                    src={ep.thumbnail}
                    onError={(e) => {
                      if (e.currentTarget.src !== ep.thumbnailFallback) {
                        e.currentTarget.src = ep.thumbnailFallback;
                      }
                    }}
                    alt={ep.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-lg">
                      <Play className="ml-0.5 h-5 w-5 fill-black" />
                    </span>
                  </span>
                  {pct > 0 && (
                    <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                      <span
                        className="block h-full bg-[#e50914]"
                        style={{ width: `${pct}%` }}
                      />
                    </span>
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                        {ep.episodeNumber !== undefined && (
                          <span className="font-semibold text-neutral-200">
                            EP.{ep.episodeNumber}
                          </span>
                        )}
                        {ep.collection && <span>{ep.collection}</span>}
                        {dateStr && <span>· {dateStr}</span>}
                        {epProgress && (
                          <span className="font-medium text-[#e50914]">
                            · Paused {formatSecondsClock(epProgress.currentTime)}{" "}
                            ({formatRemainingTime(epProgress.currentTime, epProgress.durationSeconds)},{" "}
                            {formatLastWatchedRelative(epProgress.updatedAt)})
                          </span>
                        )}
                        {!epProgress && done && (
                          <span className="font-medium text-emerald-300">
                            · Watched
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/watch/player/${ep.videoId}`}
                        className="mt-1 block text-base font-semibold text-white hover:underline"
                      >
                        {ep.title}
                      </Link>

                      {ep.description && (
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
                          {ep.description}
                        </p>
                      )}
                    </div>

                    <span className="shrink-0 text-xs font-medium text-neutral-300 tabular-nums">
                      {ep.duration}
                    </span>
                  </div>

                  {ep.members && ep.members.length > 0 && (
                    <p className="mt-1.5 text-xs text-neutral-400">
                      Featuring: {ep.members.join(", ")}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/watch/player/${ep.videoId}`}
                      className="inline-flex items-center gap-1.5 rounded bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white hover:text-black"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {epProgress ? "Resume" : "Play Episode"}
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleMyList("episode", ep.videoId)}
                      className="inline-flex items-center gap-1.5 rounded border border-white/15 px-3 py-1.5 text-xs text-neutral-300 transition hover:border-white/40 hover:text-white"
                    >
                      {savedEp ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Saved
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" /> My List
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWatched(ep.videoId)}
                      className={`inline-flex items-center gap-1.5 rounded border px-3 py-1.5 text-xs transition ${
                        done
                          ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                          : "border-white/15 text-neutral-400 hover:border-white/40 hover:text-white"
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {done ? "Watched" : "Mark Watched"}
                    </button>

                    <NetflixRateButton
                      targetKey={`video:${ep.videoId}`}
                      variant="circle"
                      sizeClassName="h-7 w-7"
                      align="left"
                    />
                    <RatingScoreBadge
                      summary={getSummary(`video:${ep.videoId}`)}
                      compact
                    />

                    {/* Live Global Emoji Reactions (Love / Laugh / Fire) */}
                    <div className="flex items-center gap-1">
                      {(
                        [
                          { kind: "heart", emoji: "❤️", activeRing: "border-rose-400/70 bg-rose-500/20 text-white" },
                          { kind: "laugh", emoji: "😂", activeRing: "border-amber-400/70 bg-amber-500/20 text-white" },
                          { kind: "fire", emoji: "🔥", activeRing: "border-orange-400/70 bg-orange-500/20 text-white" },
                        ] as const
                      ).map((rx) => {
                        const count = reactionsByVideo[ep.videoId]?.[rx.kind] ?? 0;
                        const active = hasReacted(ep.videoId, rx.kind);
                        return (
                          <button
                            key={rx.kind}
                            type="button"
                            onClick={() => addReaction(ep.videoId, rx.kind)}
                            className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition active:scale-95 ${
                              active
                                ? rx.activeRing
                                : "border-white/15 bg-white/5 text-neutral-300 hover:border-white/35 hover:text-white"
                            }`}
                            aria-pressed={active}
                          >
                            <span>{rx.emoji}</span>
                            {count > 0 && <span className="tabular-nums">{count}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
