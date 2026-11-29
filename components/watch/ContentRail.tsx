"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SeriesSlug, WatchEpisode } from "@/lib/watch/catalog";
import type { ContinueWatchingEntry } from "./WatchContext";
import { VideoCard } from "./VideoCard";

export interface RailItem {
  episode: WatchEpisode;
  progress?: ContinueWatchingEntry;
  watchedAt?: number;
}

interface ContentRailProps {
  title: string;
  subtitle?: string;
  items: RailItem[];
  exploreHref?: string;
  seriesSlug?: SeriesSlug;
  onRemoveProgress?: (videoId: string) => void;
  showSeriesLabel?: boolean;
}

export function ContentRail({
  title,
  subtitle,
  items,
  exploreHref,
  seriesSlug,
  onRemoveProgress,
  showSeriesLabel = true,
}: ContentRailProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  if (items.length === 0) return null;

  const updateScrollButtons = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 16);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 16);
  };

  const scrollByDirection = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.78));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const targetHref =
    exploreHref ?? (seriesSlug ? `/watch/series/${seriesSlug}` : undefined);

  return (
    <section className="relative py-2">
      {/* Rail Header */}
      <div className="mx-auto mb-1 flex max-w-[1480px] items-baseline justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline gap-2.5">
          {targetHref ? (
            <Link
              href={targetHref}
              className="group/title inline-flex items-center gap-1.5 text-lg font-semibold tracking-tight text-white transition hover:text-neutral-200 sm:text-xl"
            >
              <span>{title}</span>
              <span className="inline-flex items-center text-xs font-medium text-[#54b9c5] opacity-0 transition-opacity duration-200 group-hover/title:opacity-100">
                Explore All <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ) : (
            <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
              {title}
            </h2>
          )}
          {subtitle && (
            <span className="text-xs font-normal text-neutral-400">
              {subtitle}
            </span>
          )}
        </div>

        {targetHref && (
          <Link
            href={targetHref}
            className="shrink-0 text-xs font-medium text-neutral-400 transition hover:text-white sm:hidden"
          >
            All
          </Link>
        )}
      </div>

      {/* Horizontal Rail + Prev/Next Controls */}
      <div className="group/rail relative mx-auto max-w-[1480px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label={`Scroll ${title} left`}
          className={`absolute top-8 bottom-8 left-0 z-30 hidden w-11 items-center justify-center bg-gradient-to-r from-[#141414]/95 to-transparent text-white transition-opacity duration-200 md:flex ${
            canScrollLeft
              ? "opacity-0 group-hover/rail:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="flex gap-3 overflow-x-auto px-4 pt-6 pb-8 [scrollbar-width:none] sm:px-8 lg:gap-3.5 lg:px-12 [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item, idx) => {
            const edgePosition =
              idx === 0
                ? "first"
                : idx === items.length - 1
                  ? "last"
                  : "middle";
            return (
              <VideoCard
                key={item.episode.videoId}
                episode={item.episode}
                progress={item.progress}
                watchedAt={item.watchedAt}
                edgePosition={edgePosition}
                onRemoveProgress={onRemoveProgress}
                showSeriesLabel={showSeriesLabel}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByDirection("right")}
          aria-label={`Scroll ${title} right`}
          className={`absolute top-8 right-0 bottom-8 z-30 hidden w-11 items-center justify-center bg-gradient-to-l from-[#141414]/95 to-transparent text-white transition-opacity duration-200 md:flex ${
            canScrollRight
              ? "opacity-0 group-hover/rail:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-7 w-7" />
        </button>
      </div>
    </section>
  );
}
