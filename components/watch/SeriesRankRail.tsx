"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { HeartflixRibbon } from "./HeartflixLogo";
import { SERIES_POSTER_MAP } from "@/lib/watch/heartsflix-assets";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useWatch } from "./WatchContext";

export function SeriesRankRail() {
  const { series, openInfoModal } = useWatch();
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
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
    <section className="hf-rail-section relative">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-14">
        <Link
          href="/watch/series"
          className="group/title inline-flex items-baseline gap-2 text-[16px] font-semibold tracking-tight text-[#e5e5e5] transition hover:text-white sm:text-[18px] lg:text-[21px]"
        >
          <span>{isId ? `Top ${series.length} Serial` : `Top ${series.length} Series`}</span>
          <span className="hidden items-center text-xs font-semibold text-[#54b9c5] opacity-0 transition-opacity duration-200 group-hover/title:opacity-100 md:inline-flex">
            {isId ? "Jelajahi" : "Explore All"} <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </Link>
        <Link
          href="/watch/series"
          className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-neutral-400 transition hover:text-white md:hidden"
        >
          {isId ? "Lihat Semua" : "See All"}
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="group/rank relative mx-auto max-w-[1600px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label="Scroll Official Series Lineup left"
          className={`absolute top-2 bottom-4 left-0 z-30 hidden w-12 items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollLeft
              ? "opacity-0 group-hover/rank:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-8 w-8" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="flex gap-2 overflow-x-auto px-4 pt-2 pb-5 [scrollbar-width:none] sm:gap-3 sm:px-8 lg:px-14 [&::-webkit-scrollbar]:hidden"
        >
          {series.map((s, idx) => {
            const rank = idx + 1;

            return (
              <button
                key={s.slug}
                type="button"
                onClick={() => openInfoModal(s.slug)}
                aria-label={`Open ${s.title}`}
                className="group relative flex h-[110px] w-[228px] shrink-0 cursor-pointer items-center text-left transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] sm:h-[144px] sm:w-[298px] lg:h-[160px] lg:w-[330px]"
              >
                {/* Exact Netflix Outlined Rank Numeral (zero heavy CSS filters for 60fps laptop scroll) */}
                <svg
                  viewBox="0 0 92 128"
                  className="relative z-10 h-full w-[58px] shrink-0 overflow-visible select-none sm:w-[76px] lg:w-[86px]"
                  aria-hidden="true"
                >
                  <text
                    x="48"
                    y="112"
                    textAnchor="middle"
                    fill="#000000"
                    stroke="#595959"
                    strokeWidth="4.5"
                    strokeLinejoin="round"
                    style={{
                      fontFamily:
                        "var(--font-netflix-display), 'Bebas Neue', Impact, sans-serif",
                      fontSize: "126px",
                      fontWeight: 700,
                    }}
                  >
                    {rank}
                  </text>
                </svg>

                {/* Crisp 16:9 Artwork Card */}
                <div className="hf-skeleton relative z-0 -ml-3.5 aspect-video flex-1 overflow-hidden rounded-[4px] bg-[#181818] transition group-hover:ring-1 group-hover:ring-white/45">
                  <img
                    src={SERIES_POSTER_MAP[s.slug] ?? `https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                    decoding="async"
                    draggable={false}
                    onLoad={(e) =>
                      e.currentTarget.parentElement?.classList.remove("hf-skeleton")
                    }
                    onError={(e) => {
                      const fallback = `https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`;
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      } else {
                        e.currentTarget.parentElement?.classList.remove("hf-skeleton");
                      }
                    }}
                    alt={s.title}
                    loading="lazy"
                    className="pointer-events-none h-full w-full object-cover select-none"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-transparent" />
                  <span className="pointer-events-none absolute top-1.5 left-1.5">
                    <HeartflixRibbon className="h-3.5 w-auto" />
                  </span>
                  <div className="pointer-events-none absolute inset-x-2 bottom-1.5">
                    <p className="truncate text-[11px] font-bold text-white sm:text-xs">
                      {s.title}
                    </p>
                    <p className="text-[9px] font-medium text-neutral-300">
                      {s.episodes.length} {isId ? "Episode" : "Episodes"}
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
          className={`absolute top-2 right-0 bottom-4 z-30 hidden w-12 items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollRight
              ? "opacity-0 group-hover/rank:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
}
