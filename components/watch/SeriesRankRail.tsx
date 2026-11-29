"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useWatch } from "./WatchContext";
import { formatDurationVerbose, getSeriesTotalSeconds } from "./watch-helpers";

export function SeriesRankRail() {
  const { series, openInfoModal } = useWatch();

  return (
    <section className="relative py-3">
      <div className="mx-auto mb-2 flex max-w-[1480px] items-baseline justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            Official Series Lineup
          </h2>
          <span className="text-xs text-neutral-400">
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

      <div className="mx-auto flex max-w-[1480px] gap-4 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:px-8 lg:gap-6 lg:px-12 [&::-webkit-scrollbar]:hidden">
        {series.map((s, idx) => {
          const rank = idx + 1;
          const totalDuration = formatDurationVerbose(
            getSeriesTotalSeconds(s.episodes),
          );

          return (
            <div
              key={s.slug}
              className="group relative flex w-[280px] shrink-0 items-center sm:w-[310px]"
            >
              {/* Netflix-inspired large outlined rank numeral */}
              <svg
                viewBox="0 0 90 130"
                className="h-[118px] w-[72px] shrink-0 select-none sm:h-[132px] sm:w-[82px]"
                aria-hidden="true"
              >
                <text
                  x="45"
                  y="114"
                  textAnchor="middle"
                  fill="#141414"
                  stroke="#595959"
                  strokeWidth="4"
                  fontSize="116"
                  fontWeight="900"
                  fontFamily="system-ui, sans-serif"
                >
                  {rank}
                </text>
              </svg>

              {/* Card Thumbnail */}
              <Link
                href={`/watch/series/${s.slug}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey) return;
                }}
                className="-ml-3 relative block aspect-video flex-1 overflow-hidden rounded-[4px] bg-[#1b1b1b] ring-1 ring-white/10 transition duration-300 group-hover:scale-[1.04] group-hover:ring-white/35"
              >
                <img
                  src={`https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                  alt={s.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                <div className="absolute inset-x-2.5 bottom-2.5">
                  <p className="truncate text-sm font-bold text-white">
                    {s.title}
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-neutral-300">
                    {s.episodes.length} Episodes · {totalDuration}
                  </p>
                </div>
              </Link>

              <button
                type="button"
                onClick={() => openInfoModal(s.slug)}
                className="sr-only"
              >
                Inspect {s.title}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
