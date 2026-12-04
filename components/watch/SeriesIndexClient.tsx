"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Play, Plus, Check, ArrowRight, Sparkles } from "lucide-react";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { SERIES_VIBES } from "@/lib/watch/series-vibes";
import { useWatch } from "./WatchContext";

export function SeriesIndexClient() {
  const { series, isInMyList, toggleMyList, getProgressForVideo, openInfoModal } =
    useWatch();
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = [
    "All",
    "Variety",
    "Reality & Travel",
    "Docu-Behind",
    "Member Vlogs",
  ];

  const filtered =
    activeCategory === "All"
      ? series
      : series.filter((s) => s.category === activeCategory);

  return (
    <div className="mx-auto max-w-[1480px] px-4 pt-28 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.22em] text-neutral-400 uppercase">
            Hearts2Hearts Catalog
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Official Series
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-neutral-400">
            Every official Hearts2Hearts variety series, travel diary, documentary
            archive, and member vlog organized chronologically.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-sm px-3.5 py-1.5 text-xs font-medium transition ${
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

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((s) => {
          const saved = isInMyList("series", s.slug);
          const resumeEp =
            s.episodes.find((ep) => getProgressForVideo(ep.videoId)) ??
            s.episodes[0];
          const hasResume = Boolean(
            resumeEp && getProgressForVideo(resumeEp.videoId),
          );
          const vibe = SERIES_VIBES[s.slug];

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
                  src={`https://i.ytimg.com/vi/${s.heroVideoId}/maxresdefault.jpg`}
                  onError={(e) => {
                    const fallback = `https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`;
                    if (e.currentTarget.src !== fallback) {
                      e.currentTarget.src = fallback;
                    }
                  }}
                  alt={s.title}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-black/25 to-transparent" />
                {vibe && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-neutral-100 backdrop-blur-sm">
                    <Sparkles className="h-3 w-3 text-[#54b9c5]" />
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
                    {s.episodes.length} Episodes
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
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {resumeEp && (
                    <Link
                      href={`/watch/player/${resumeEp.videoId}`}
                      onClick={() => triggerMobilePlayFullscreen()}
                      className="inline-flex items-center gap-1.5 rounded bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-neutral-200 active:scale-95"
                    >
                      <Play className="h-3.5 w-3.5 fill-black" />
                      {hasResume ? "Resume" : "Play"}
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => openInfoModal(s.slug)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/25 bg-white/5 px-3 py-2 text-xs font-medium text-white transition hover:border-white hover:bg-white/15 active:scale-95"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#54b9c5]" />
                    Preview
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
    </div>
  );
}
