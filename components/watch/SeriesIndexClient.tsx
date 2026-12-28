"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Plus, Check, ArrowRight, CheckCircle2 } from "lucide-react";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { SERIES_VIBES } from "@/lib/watch/series-vibes";
import { SERIES_POSTER_MAP } from "@/lib/watch/heartsflix-assets";
import {
  CARRD_EXTRA_SERIES,
  CARRD_GROUP_LABELS,
  type CarrdCollectionGroup,
} from "@/lib/watch/carrd-collections";
import { useAppState } from "@/components/providers/AppStateProvider";
import { NetflixRateButton, RatingScoreBadge } from "./NetflixRateButton";
import { useRatings } from "./RatingsContext";
import { useWatch } from "./WatchContext";

type ProgressFilter = "all" | "in-progress" | "completed" | "not-started";

const CATEGORY_MAP = [
  { id: "All", labelId: "Semua", labelEn: "All" },
  { id: "Variety", labelId: "Variety", labelEn: "Variety" },
  { id: "Reality & Travel", labelId: "Reality & Travel", labelEn: "Reality & Travel" },
  { id: "Docu-Behind", labelId: "Di Balik Layar", labelEn: "Docu-Behind" },
  { id: "Member Vlogs", labelId: "Vlog Member", labelEn: "Member Vlogs" },
] as const;

export function SeriesIndexClient() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const {
    series,
    isInMyList,
    toggleMyList,
    getProgressForVideo,
    isWatched,
    openInfoModal,
  } = useWatch();
  const { getAggregatedSummary } = useRatings();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>("all");
  const [archiveGroup, setArchiveGroup] = useState<"all" | CarrdCollectionGroup>("all");

  const filteredArchive =
    archiveGroup === "all"
      ? CARRD_EXTRA_SERIES
      : CARRD_EXTRA_SERIES.filter((c) => c.group === archiveGroup);

  const getCompletion = (s: (typeof series)[number]) => {
    const total = s.episodes.length;
    const watchedCount = s.episodes.filter((ep) => isWatched(ep.videoId)).length;
    const hasInProgress = s.episodes.some((ep) => Boolean(getProgressForVideo(ep.videoId)));
    const pct = total > 0 ? Math.round((watchedCount / total) * 100) : 0;
    return { total, watchedCount, pct, hasInProgress };
  };

  const filtered = series.filter((s) => {
    if (activeCategory !== "All" && s.category !== activeCategory) return false;
    const { watchedCount, total, hasInProgress } = getCompletion(s);
    if (progressFilter === "completed") return total > 0 && watchedCount >= total;
    if (progressFilter === "in-progress")
      return (watchedCount > 0 && watchedCount < total) || hasInProgress;
    if (progressFilter === "not-started") return watchedCount === 0 && !hasInProgress;
    return true;
  });

  return (
    <div className="mx-auto max-w-[1480px] px-4 pt-20 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <div className="flex flex-col gap-3.5 border-b border-white/10 pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {isId ? "Serial" : "Series"}
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-neutral-400 sm:text-sm">
              {isId
                ? "Variety show, catatan liburan, balik layar, dan vlog member."
                : "Variety shows, travel diaries, behind-the-scenes, and member vlogs."}
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden">
            {CATEGORY_MAP.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 cursor-pointer rounded-sm px-3 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                  activeCategory === cat.id
                    ? "bg-white text-black"
                    : "border border-white/15 bg-white/5 text-neutral-300 hover:border-white/35 hover:text-white"
                }`}
              >
                {isId ? cat.labelId : cat.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Completion Progress Filter Pills (single scrollable row on mobile) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: "all", labelId: "Semua Progres", labelEn: "All Progress" },
              { id: "in-progress", labelId: "Sedang Ditonton", labelEn: "In Progress" },
              { id: "completed", labelId: "Selesai", labelEn: "Completed" },
              { id: "not-started", labelId: "Belum Ditonton", labelEn: "Not Started" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setProgressFilter(tab.id)}
              className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                progressFilter === tab.id
                  ? "bg-[#e50914] text-white"
                  : "border border-white/15 bg-black/40 text-neutral-300 hover:border-white/35 hover:text-white"
              }`}
            >
              {isId ? tab.labelId : tab.labelEn}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-neutral-400">
          {isId
            ? "Belum ada serial di filter progres ini."
            : "No series match this progress filter yet."}
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 md:mt-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {filtered.map((s) => {
            const saved = isInMyList("series", s.slug);
            const resumeEp =
              s.episodes.find((ep) => getProgressForVideo(ep.videoId)) ??
              s.episodes.find((ep) => !isWatched(ep.videoId)) ??
              s.episodes[0];
            const hasResume = Boolean(
              resumeEp && getProgressForVideo(resumeEp.videoId),
            );
            const vibe = SERIES_VIBES[s.slug];
            const { total, watchedCount, pct } = getCompletion(s);
            const seriesRating = getAggregatedSummary(
              `series:${s.slug}`,
              s.episodes.map((e) => `video:${e.videoId}`),
            );

            return (
              <article
                key={s.slug}
                className="hf-card-motion group flex flex-col overflow-hidden rounded-[6px] border border-white/10 bg-[#1a1a1a] hover:border-white/25 hover:bg-[#202020]"
              >
                <button
                  type="button"
                  onClick={() => openInfoModal(s.slug)}
                  aria-label={`${isId ? "Buka pratinjau" : "Open live preview for"} ${s.title}`}
                  className="relative aspect-video w-full cursor-pointer overflow-hidden bg-black text-left"
                >
                  <img
                    src={SERIES_POSTER_MAP[s.slug] ?? `https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const fallback = `https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`;
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    alt={s.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-black/25 to-transparent" />
                  {vibe && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-neutral-100">
                      {vibe.moodPill}
                    </span>
                  )}
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-black shadow transition group-hover:scale-105">
                    <Play className="h-2.5 w-2.5 fill-black" />
                    {isId ? "Pratinjau" : "Preview"}
                  </span>
                  <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs font-medium">
                    <span className="rounded bg-black/75 px-2 py-0.5 text-neutral-200 tabular-nums">
                      {s.releaseYear}
                    </span>
                    <span className="rounded bg-black/75 px-2 py-0.5 text-white tabular-nums">
                      {total} {isId ? "Episode" : "Episodes"}
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <button
                      type="button"
                      onClick={() => openInfoModal(s.slug)}
                      className="block cursor-pointer text-left text-xl font-bold text-white hover:underline"
                    >
                      {s.title}
                    </button>
                    {s.nativeTitle && (
                      <p className="mt-0.5 text-xs font-medium text-neutral-400">
                        {s.nativeTitle}
                      </p>
                    )}
                    <div className="mt-1.5">
                      <RatingScoreBadge summary={seriesRating} compact />
                    </div>
                    <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-neutral-300">
                      {s.description}
                    </p>

                    {/* Marathon Completion Progress Bar */}
                    <div className="mt-4">
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold">
                        <span
                          className={
                            pct >= 100
                              ? "inline-flex items-center gap-1 text-emerald-400"
                              : "text-neutral-400"
                          }
                        >
                          {pct >= 100 && <CheckCircle2 className="h-3 w-3" />}
                          {watchedCount}/{total} {isId ? "ditonton" : "watched"}
                        </span>
                        <span className="text-neutral-300 tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={`h-full transition-all duration-300 ${
                            pct >= 100 ? "bg-emerald-400" : "bg-[#e50914]"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-5">
                    {resumeEp && (
                      <Link
                        href={`/watch/player/${resumeEp.videoId}`}
                        onClick={() => triggerMobilePlayFullscreen()}
                        className="inline-flex items-center gap-1.5 rounded bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-neutral-200 active:scale-95"
                      >
                        <Play className="h-3.5 w-3.5 fill-black" />
                        {hasResume
                          ? isId
                            ? "Lanjut"
                            : "Resume"
                          : watchedCount > 0
                            ? isId
                              ? "Berikutnya"
                              : "Up Next"
                            : isId
                              ? "Putar"
                              : "Play"}
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => openInfoModal(s.slug)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/25 bg-white/5 px-3 py-2 text-xs font-medium text-white transition hover:border-white hover:bg-white/15 active:scale-95"
                    >
                      Info
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleMyList("series", s.slug)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/25 px-3 py-2 text-xs font-medium text-neutral-200 transition hover:border-white hover:text-white active:scale-95"
                    >
                      {saved ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> {isId ? "Tersimpan" : "Saved"}
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" /> {isId ? "Daftar" : "My List"}
                        </>
                      )}
                    </button>

                    <NetflixRateButton
                      targetKey={`series:${s.slug}`}
                      variant="circle"
                      align="left"
                    />

                    <Link
                      href={`/watch/series/${s.slug}`}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-neutral-300 transition hover:text-white"
                    >
                      {isId ? "Episode" : "Episodes"} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Complete Expanded Archive: Originals, Variety, Performances, Music Shows & Misc (39 Collections) */}
      <section className="mt-14 border-t border-white/10 pt-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {isId ? "Koleksi Lengkap Lainnya" : "More Collections & Archive"}
            </h2>
            <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
              {isId
                ? `${CARRD_EXTRA_SERIES.length} serial tambahan — Originals, Variety Show, Performances, Music Show & Miscellaneous.`
                : `${CARRD_EXTRA_SERIES.length} additional collections — Originals, Variety Shows, Performances, Music Shows & Miscellaneous.`}
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden">
            {(
              [
                { id: "all", labelId: "Semua", labelEn: "All" },
                { id: "eras", labelId: "Arsip Era", labelEn: "Era Archive" },
                { id: "originals", labelId: "Originals", labelEn: "Originals" },
                { id: "variety", labelId: "Variety Show", labelEn: "Variety" },
                { id: "performances", labelId: "Performances", labelEn: "Performances" },
                { id: "music-shows", labelId: "Music Show", labelEn: "Music Shows" },
                { id: "misc", labelId: "Miscellaneous", labelEn: "Miscellaneous" },
              ] as const
            ).map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setArchiveGroup(g.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  archiveGroup === g.id
                    ? "bg-white text-black"
                    : "border border-white/15 bg-[#222] text-neutral-300 hover:border-white/40 hover:text-white"
                }`}
              >
                {isId ? g.labelId : g.labelEn}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredArchive.map((col) => {
            const gLabel = CARRD_GROUP_LABELS[col.group];
            const colScore = getAggregatedSummary(
              `collection:${col.slug}`,
              col.episodes.map(
                (ep) => `video:${ep.youtubeId || `${col.slug}-${ep.number}`}`,
              ),
            );
            return (
              <Link
                key={col.slug}
                href={`/watch/collection/${col.slug}`}
                className="hf-card-motion group flex flex-col overflow-hidden rounded-[6px] border border-white/10 bg-[#1a1a1a] hover:border-white/35"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <img
                    src={col.poster}
                    alt={col.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.04]"
                  />
                  <span className="absolute top-2 left-2 rounded-[3px] bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-neutral-100">
                    {isId ? gLabel.id : gLabel.en}
                  </span>
                  <span className="absolute right-2 bottom-2 rounded-[3px] bg-[#e50914] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    {col.episodes.length} EP
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <h3 className="line-clamp-1 text-sm font-bold text-white group-hover:text-amber-300">
                      {col.title}
                    </h3>
                    <div className="mt-1">
                      <RatingScoreBadge summary={colScore} compact />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-400">
                      {col.description}
                    </p>
                  </div>
                  <p className="mt-2.5 text-[11px] font-medium text-neutral-300">
                    {col.year} · {col.language}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
