"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useWatch } from "./WatchContext";
import { formatDurationVerbose, getSeriesTotalSeconds } from "./watch-helpers";

export function SeriesRankRail() {
  const { series } = useWatch();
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
    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative py-2">
      <div className="mx-auto flex max-w-[1520px] items-baseline justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="text-base font-semibold tracking-tight text-[#e5e5e5] sm:text-lg">
            Official Series Lineup
          </h2>
          <span className="text-[11px] text-neutral-400">
            All 6 curated Hearts2Hearts collections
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

            return (
              <Link
                key={s.slug}
                href={`/watch/series/${s.slug}`}
                className="group relative flex h-[175px] w-[225px] shrink-0 items-center transition-transform duration-300 hover:scale-[1.04] sm:h-[205px] sm:w-[262px]"
              >
                {/* Exact Netflix-style Outlined Numeral SVG */}
                <svg
                  viewBox="0 0 112 152"
                  className="relative z-10 h-full w-[94px] shrink-0 overflow-visible select-none sm:w-[110px]"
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
                      <stop offset="0%" stopColor="#d4d4d4" />
                      <stop offset="55%" stopColor="#858585" />
                      <stop offset="100%" stopColor="#3d3d3d" />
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
                    x="58"
                    y="134"
                    textAnchor="middle"
                    fill={`url(#${fillGradId})`}
                    stroke={`url(#${strokeGradId})`}
                    strokeWidth="4.5"
                    strokeLinejoin="round"
                    style={{
                      fontFamily:
                        "var(--font-netflix-display), 'Bebas Neue', Impact, sans-serif",
                      fontSize: "152px",
                      fontWeight: 700,
                      filter: "drop-shadow(0px 6px 12px rgba(0,0,0,0.85))",
                    }}
                  >
                    {rank}
                  </text>
                </svg>

                {/* Portrait-proportioned Series Poster flush behind the right edge of numeral */}
                <div className="relative z-0 -ml-6 h-full flex-1 overflow-hidden rounded-[4px] bg-[#1b1b1b] ring-1 ring-white/15 transition group-hover:ring-white/45">
                  <img
                    src={`https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                    alt={s.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
                  <div className="absolute inset-x-2.5 bottom-2.5">
                    <span className="inline-block rounded-xs bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                      {s.category}
                    </span>
                    <p className="mt-1 line-clamp-1 text-sm font-bold text-white">
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[10px] font-medium text-neutral-300">
                      {s.episodes.length} Episodes · {totalDuration}
                    </p>
                  </div>
                </div>
              </Link>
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
