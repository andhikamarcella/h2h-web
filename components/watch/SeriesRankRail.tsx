"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, Sparkles } from "lucide-react";
import { SERIES_VIBES } from "@/lib/watch/series-vibes";
import { useWatch } from "./WatchContext";
import { formatDurationVerbose, getSeriesTotalSeconds } from "./watch-helpers";

export function SeriesRankRail() {
  const { series, openInfoModal } = useWatch();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 10);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(updateScrollButtons, 50);
    window.addEventListener("resize", updateScrollButtons);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [updateScrollButtons, series.length]);

  const scrollByDirection = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative py-2">
      <div className="mx-auto flex max-w-[1520px] items-baseline justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="text-base font-bold tracking-tight text-[#e5e5e5] sm:text-lg">
            Official Series Lineup
          </h2>
          <span className="text-[11px] text-neutral-400">
            All {series.length} Hearts2Hearts original collections
          </span>
        </div>
        <Link
          href="/watch/series"
          className="inline-flex items-center gap-1 text-xs font-medium text-neutral-300 transition hover:text-white"
        >
          Browse Series <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="group/rank relative mx-auto max-w-[1520px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label="Scroll Official Series Lineup left"
          className={`absolute top-2 bottom-4 left-0 z-30 hidden w-11 items-center justify-center bg-[#141414]/80 text-white transition-opacity duration-200 hover:bg-[#141414]/95 md:flex ${
            canScrollLeft
              ? "opacity-85 group-hover/rank:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="flex gap-3 overflow-x-auto px-4 pt-3 pb-6 [scrollbar-width:none] sm:gap-5 sm:px-8 lg:px-12 [&::-webkit-scrollbar]:hidden"
        >
          {series.map((s, idx) => {
            const rank = idx + 1;
            const totalDuration = formatDurationVerbose(
              getSeriesTotalSeconds(s.episodes),
            );
            const strokeGradId = `hf-rank-stroke-${rank}`;
            const fillGradId = `hf-rank-fill-${rank}`;
            const vibe = SERIES_VIBES[s.slug];

            return (
              <button
                key={s.slug}
                type="button"
                onClick={() => openInfoModal(s.slug)}
                aria-label={`Open interactive preview for ${s.title}`}
                className="group relative flex h-[132px] w-[268px] shrink-0 cursor-pointer items-center text-left transition-transform duration-300 ease-out hover:scale-[1.04] active:scale-[0.98] sm:h-[158px] sm:w-[326px]"
              >
                {/* Exact Netflix Outlined Rank Numeral beside Landscape 16:9 YouTube Thumbnail */}
                <svg
                  viewBox="0 0 92 128"
                  className="relative z-10 h-full w-[72px] shrink-0 overflow-visible select-none sm:w-[86px]"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient
                      id={strokeGradId}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#e5e5e5" />
                      <stop offset="55%" stopColor="#8a8a8a" />
                      <stop offset="100%" stopColor="#404040" />
                    </linearGradient>
                    <linearGradient
                      id={fillGradId}
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#141414" />
                      <stop offset="100%" stopColor="#000000" />
                    </linearGradient>
                  </defs>
                  <text
                    x="48"
                    y="112"
                    textAnchor="middle"
                    fill={`url(#${fillGradId})`}
                    stroke={`url(#${strokeGradId})`}
                    strokeWidth="4"
                    strokeLinejoin="round"
                    style={{
                      fontFamily:
                        "var(--font-netflix-display), 'Bebas Neue', Impact, sans-serif",
                      fontSize: "126px",
                      fontWeight: 700,
                      filter: "drop-shadow(0px 6px 12px rgba(0,0,0,0.9))",
                    }}
                  >
                    {rank}
                  </text>
                </svg>

                {/* 16:9 Landscape Thumbnail Matching YouTube Aspect Ratio */}
                <div className="relative z-0 -ml-4 aspect-video flex-1 overflow-hidden rounded-[4px] bg-[#1b1b1b] ring-1 ring-white/15 transition group-hover:ring-white/50">
                  <img
                    src={`https://i.ytimg.com/vi/${s.heroVideoId}/maxresdefault.jpg`}
                    onError={(e) => {
                      const fallback = `https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`;
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      }
                    }}
                    alt={s.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/25 to-transparent" />
                  <div className="absolute top-2 right-2 left-2 flex items-center justify-between gap-1.5">
                    {vibe && (
                      <span className="inline-flex max-w-[68%] items-center gap-1 truncate rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold text-neutral-100 backdrop-blur-sm">
                        <Sparkles className="h-2.5 w-2.5 shrink-0 text-[#54b9c5]" />
                        <span className="truncate">{vibe.moodPill}</span>
                      </span>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-black opacity-90 shadow transition group-hover:scale-105 group-hover:opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                      <Play className="h-2.5 w-2.5 fill-black" />
                      Preview
                    </span>
                  </div>
                  <div className="absolute inset-x-2.5 bottom-2">
                    <span className="inline-block rounded-xs bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                      {s.category}
                    </span>
                    <p className="mt-0.5 truncate text-xs font-bold text-white sm:text-sm">
                      {s.title}
                    </p>
                    <p className="text-[10px] font-medium text-neutral-300">
                      {s.episodes.length} Episodes · {totalDuration}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByDirection("right")}
          aria-label="Scroll Official Series Lineup right"
          className={`absolute top-2 right-0 bottom-4 z-30 hidden w-11 items-center justify-center bg-[#141414]/80 text-white transition-opacity duration-200 hover:bg-[#141414]/95 md:flex ${
            canScrollRight
              ? "opacity-85 group-hover/rank:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-7 w-7" />
        </button>
      </div>
    </section>
  );
}
