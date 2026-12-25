"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { SeriesSlug, WatchEpisode } from "@/lib/watch/catalog";
import { useAppState } from "@/components/providers/AppStateProvider";
import { type ContinueWatchingEntry } from "./WatchContext";
import { VideoCard } from "./VideoCard";

export interface RailItem {
  episode: WatchEpisode;
  progress?: ContinueWatchingEntry;
  watchedAt?: number;
}

interface ContentRailProps {
  title: string;
  items: RailItem[];
  exploreHref?: string;
  seriesSlug?: SeriesSlug;
  onRemoveProgress?: (videoId: string) => void;
  showSeriesLabel?: boolean;
}

export function ContentRail({
  title,
  items,
  exploreHref,
  seriesSlug,
  onRemoveProgress,
  showSeriesLabel = true,
}: ContentRailProps) {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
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
    const distance = Math.max(300, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const targetHref =
    exploreHref ?? (seriesSlug ? `/watch/series/${seriesSlug}` : undefined);

  return (
    <section className="hf-rail-section relative">
      {/* Authentic 1-line Netflix Row Header */}
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-14">
        {targetHref ? (
          <Link
            href={targetHref}
            className="group/title inline-flex items-baseline gap-2 text-[16px] font-semibold tracking-tight text-[#e5e5e5] transition hover:text-white sm:text-[18px] lg:text-[21px]"
          >
            <span className="truncate">{title}</span>
            <span className="hidden items-center text-xs font-semibold text-[#54b9c5] opacity-0 transition-opacity duration-200 group-hover/title:opacity-100 md:inline-flex">
              {isId ? "Jelajahi" : "Explore All"} <ChevronRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ) : (
          <h2 className="truncate text-[16px] font-semibold tracking-tight text-[#e5e5e5] sm:text-[18px] lg:text-[21px]">
            {title}
          </h2>
        )}

        {targetHref && (
          <Link
            href={targetHref}
            className="inline-flex shrink-0 items-center gap-0.5 text-xs font-medium text-neutral-400 transition hover:text-white md:hidden"
          >
            {isId ? "Lihat Semua" : "See All"}
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>

      {/* Horizontal Rail + Prev/Next Edge Arrows */}
      <div className="group/rail relative mx-auto max-w-[1600px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label={`Scroll ${title} left`}
          className={`absolute top-2 bottom-4 left-0 z-30 hidden w-12 items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollLeft
              ? "opacity-0 group-hover/rail:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-8 w-8" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="flex gap-1.5 overflow-x-auto px-4 pt-2 pb-5 [scrollbar-width:none] sm:gap-2 sm:px-8 lg:px-14 [&::-webkit-scrollbar]:hidden"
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
          className={`absolute top-2 right-0 bottom-4 z-30 hidden w-12 items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollRight
              ? "opacity-0 group-hover/rail:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
}
