"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Plus, Check, ArrowRight, CheckCircle2 } from "lucide-react";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { SERIES_VIBES } from "@/lib/watch/series-vibes";
import { useWatch } from "./WatchContext";

type ProgressFilter = "all" | "in-progress" | "completed" | "not-started";

export function SeriesIndexClient() {
  const {
    series,
    isInMyList,
    toggleMyList,
    getProgressForVideo,
    isWatched,
    openInfoModal,
  } = useWatch();
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [progressFilter, setProgressFilter] = useState<ProgressFilter>("all");

  const categories = [
    "All",
    "Variety",
    "Reality & Travel",
    "Docu-Behind",
    "Member Vlogs",
  ];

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
    <div className="mx-auto max-w-[1480px] px-4 pt-28 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Series
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-neutral-400">
              Variety shows, travel diaries, behind-the-scenes, and member vlogs.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`cursor-pointer rounded-sm px-3.5 py-1.5 text-xs font-medium transition ${
                  activeCategory === cat
                    ? "bg-white text-black"
                    : "border border-white/15 bg-white/5 text-neutral-300 hover:border-white/35 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Completion Progress Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "All Progress" },
              { id: "in-progress", label: "In Progress" },
              { id: "completed", label: "Completed" },
              { id: "not-started", label: "Not Started" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setProgressFilter(tab.id)}
              className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                progressFilter === tab.id
                  ? "bg-[#e50914] text-white"
                  : "border border-white/15 bg-black/40 text-neutral-300 hover:border-white/35 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-16 text-center text-sm text-neutral-400">
          No series match this progress filter yet.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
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

            return (
              <article
                key={s.slug}
                className="group flex flex-col overflow-hidden rounded-md border border-white/10 bg-[#1a1a1a] transition duration-300 hover:-translate-y-0.5 hover:border-white/25 hover:bg-[#202020]"
              >
                <button
                  type="button"
                  onClick={() => openInfoModal(s.slug)}
                  aria-label={`Open live preview for ${s.title}`}
                  className="relative aspect-video w-full cursor-pointer overflow-hidden bg-black text-left"
                >
                  <img
                    src={`https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      const fallback = `https://i.ytimg.com/vi/${s.heroVideoId}/mqdefault.jpg`;
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    alt={s.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-black/25 to-transparent" />
                  {vibe && (
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-neutral-100">
                      {vibe.moodPill}
                    </span>
                  )}
                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-black shadow transition group-hover:scale-105">
                    <Play className="h-2.5 w-2.5 fill-black" />
                    Preview
                  </span>
                  <div className="absolute right-3 bottom-3 left-3 flex items-center justify-between text-xs font-medium">
                    <span className="rounded bg-black/75 px-2 py-0.5 text-neutral-200">
                      {s.category}
                    </span>
                    <span className="rounded bg-black/75 px-2 py-0.5 text-white tabular-nums">
                      {total} Episodes
                    </span>
                  </div>
                </button>

                <div className="flex flex-1 flex-col justify-between p-5">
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
                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-neutral-300">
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
                          {watchedCount}/{total} watched
                        </span>
                        <span className="font-mono text-neutral-300">{pct}%</span>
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

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    {resumeEp && (
                      <Link
                        href={`/watch/player/${resumeEp.videoId}`}
                        onClick={() => triggerMobilePlayFullscreen()}
                        className="inline-flex items-center gap-1.5 rounded bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-neutral-200 active:scale-95"
                      >
                        <Play className="h-3.5 w-3.5 fill-black" />
                        {hasResume ? "Resume" : watchedCount > 0 ? "Up Next" : "Play"}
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
                          <Check className="h-3.5 w-3.5" /> Saved
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" /> My List
                        </>
                      )}
                    </button>

                    <Link
                      href={`/watch/series/${s.slug}`}
                      className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-neutral-300 transition hover:text-white"
                    >
                      Episodes <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
