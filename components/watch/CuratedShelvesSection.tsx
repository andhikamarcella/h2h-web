"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronLeft, ChevronRight, Eye, Play, Plus, Tv } from "lucide-react";
import {
  CURATED_HEARTFLIX_SHELVES,
  getCuratedItemTitle,
  type CuratedShelf,
  type CuratedShelfItem,
} from "@/lib/watch/curated-shelves";
import { parseDurationToSeconds, type WatchEpisode } from "@/lib/watch/catalog";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { useAppState } from "@/components/providers/AppStateProvider";
import { NetflixRateButton } from "./NetflixRateButton";
import { useWatch } from "./WatchContext";

function curatedItemToEpisode(
  item: CuratedShelfItem,
  shelfTitle: string,
  isId: boolean,
): WatchEpisode {
  const title = getCuratedItemTitle(item, isId);
  return {
    videoId: item.youtubeId || item.id,
    title,
    seriesSlug: "stages-specials",
    seriesTitle: shelfTitle,
    duration: item.duration || "0:00",
    durationSeconds:
      parseDurationToSeconds(item.duration || "") ||
      (item.durationMinutes ?? 0) * 60,
    thumbnail: `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
    thumbnailFallback: `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
    youtubeUrl: `https://www.youtube.com/watch?v=${item.youtubeId}`,
    description:
      item.channel || (item.location ? `${item.location} · ${item.era}` : shelfTitle),
    members: item.featuredMembers.filter((m) => m !== "all"),
  };
}

function CuratedShelfRow({
  shelf,
  items,
  isId,
  activeMemberId,
}: {
  shelf: CuratedShelf;
  items: CuratedShelfItem[];
  isId: boolean;
  activeMemberId: string;
}) {
  const {
    isInMyList,
    toggleMyList,
    openMobileSheet,
    setHoverPreview,
    setActivePreviewId,
    getProgressForVideo,
    settings,
    effectiveEcoMode,
  } = useWatch();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateScrollButtons();
    const ro = new ResizeObserver(updateScrollButtons);
    ro.observe(el);
    window.addEventListener("resize", updateScrollButtons);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [items.length, updateScrollButtons]);

  const scrollByDirection = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.8));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const titleText = isId ? shelf.title.id : shelf.title.en;
  const hasOverflow = canScrollLeft || canScrollRight;

  return (
    <section className="hf-rail-section relative">
      {/* Header + Always-accessible Scroll Arrows */}
      <div className="mx-auto mb-2.5 flex max-w-[1600px] items-end justify-between gap-3 px-4 sm:px-8 lg:px-14">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold tracking-tight text-white sm:text-lg md:text-xl">
            {titleText}
          </h2>
          <p className="truncate text-xs text-neutral-400">
            {isId ? shelf.subtitle.id : shelf.subtitle.en}
          </p>
        </div>

        {hasOverflow && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByDirection("left")}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${titleText} left`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1f1f1f] text-white transition hover:border-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection("right")}
              disabled={!canScrollRight}
              aria-label={`Scroll ${titleText} right`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1f1f1f] text-white transition hover:border-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Horizontal Rail + Netflix Edge Overlay Arrows */}
      <div className="group/rail relative mx-auto max-w-[1600px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label={`Scroll ${titleText} left`}
          className={`absolute top-0 bottom-2 left-0 z-30 hidden w-12 cursor-pointer items-center justify-center bg-[#141414]/80 text-white transition hover:bg-[#141414]/95 md:flex ${
            canScrollLeft
              ? "opacity-90 group-hover/rail:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-8 w-8" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="flex gap-2.5 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] sm:gap-3 sm:px-8 lg:px-14 [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => {
            const title = getCuratedItemTitle(item, isId);
            const thumbUrl = item.youtubeId
              ? `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`
              : null;
            const isForBias =
              activeMemberId !== "s2u" && item.featuredMembers.includes(activeMemberId);
            const vid = item.youtubeId || "";
            const saved = vid ? isInMyList("episode", vid) : false;

            const triggerPreview = (cardEl: HTMLElement | null, forceSheet: boolean) => {
              if (!vid) return;
              const ep = curatedItemToEpisode(item, titleText, isId);
              const isSmall = typeof window !== "undefined" && window.innerWidth < 1024;
              if (forceSheet || isSmall || !cardEl) {
                openMobileSheet(ep);
                return;
              }
              const r = cardEl.getBoundingClientRect();
              setActivePreviewId(ep.videoId);
              setHoverPreview({
                episode: ep,
                rect: { top: r.top, left: r.left, width: r.width, height: r.height },
                progress: getProgressForVideo(ep.videoId),
              });
            };

            return (
              <div
                key={item.id}
                onMouseEnter={(e) => {
                  if (!vid || effectiveEcoMode || !settings.hoverPreview) return;
                  if (typeof window !== "undefined" && !window.matchMedia("(hover: hover)").matches) {
                    return;
                  }
                  const el = e.currentTarget;
                  if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
                  hoverTimerRef.current = window.setTimeout(() => {
                    triggerPreview(el, false);
                  }, 420);
                }}
                onMouseLeave={() => {
                  if (hoverTimerRef.current !== null) {
                    window.clearTimeout(hoverTimerRef.current);
                    hoverTimerRef.current = null;
                  }
                }}
                className="hf-card-motion group relative flex w-[240px] shrink-0 flex-col overflow-hidden rounded-[4px] bg-[#181818] hover:ring-1 hover:ring-white/45 sm:w-[270px]"
              >
                <Link
                  href={`/watch/player/${vid}`}
                  onClick={() => triggerMobilePlayFullscreen()}
                  className="relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-[#2a1518] via-[#1c1c1c] to-[#0f172a]"
                >
                  {thumbUrl ? (
                    <img
                      src={thumbUrl}
                      alt={title}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="h-full w-full scale-[1.04] object-cover transition duration-300 group-hover:scale-[1.08]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                      <Tv className="h-7 w-7 text-neutral-400" />
                      <span className="mt-2 line-clamp-2 text-xs font-semibold text-neutral-200">
                        {item.channel || item.platform || "Hearts2Hearts"}
                      </span>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                  {/* Badges */}
                  <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                    {item.isIndonesiaCollab && (
                      <span className="inline-flex items-center gap-1 rounded-[3px] bg-white px-1.5 py-0.5 text-[9px] font-bold text-red-700 shadow">
                        <span className="inline-block h-2 w-2.5 overflow-hidden rounded-[1px] border border-black/10">
                          <span className="block h-1/2 bg-[#dc2626]" />
                          <span className="block h-1/2 bg-white" />
                        </span>
                        ID Collab
                      </span>
                    )}
                    {item.isExternalPlatform && item.platform && (
                      <span className="rounded-[3px] bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold text-white shadow">
                        {item.platform}
                      </span>
                    )}
                    {isForBias && (
                      <span className="rounded-[3px] bg-amber-400 px-1.5 py-0.5 text-[9px] font-bold text-black shadow">
                        {isId ? "Pilihan Bias" : "Bias Pick"}
                      </span>
                    )}
                  </div>

                  {item.duration && (
                    <span className="absolute right-2 bottom-2 rounded-[3px] bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                      {item.duration}
                    </span>
                  )}

                  <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-[3px] bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
                    <Play className="h-2.5 w-2.5 fill-white text-white" /> {isId ? "Tonton" : "Watch"}
                  </span>
                </Link>

                <div className="flex flex-1 flex-col justify-between p-2.5">
                  <div>
                    <Link
                      href={`/watch/player/${vid}`}
                      onClick={() => triggerMobilePlayFullscreen()}
                      className="line-clamp-2 text-[13px] leading-snug font-bold text-white hover:underline"
                    >
                      {title}
                    </Link>
                    <p className="mt-1 truncate text-[11px] text-neutral-400">
                      {item.channel || item.platform || item.era}
                    </p>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerPreview(e.currentTarget.closest("div.hf-card-motion"), true);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[3px] border border-white/25 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white transition hover:bg-white hover:text-black active:scale-95"
                        title={isId ? "Lihat pratinjau" : "Preview"}
                      >
                        <Eye className="h-2.5 w-2.5" />
                        {isId ? "Pratinjau" : "Preview"}
                      </button>
                      {vid && (
                        <>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleMyList("episode", vid);
                            }}
                            aria-label={saved ? "Remove from My List" : "Add to My List"}
                            className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition active:scale-90 ${
                              saved
                                ? "border-white bg-white/20 text-white"
                                : "border-white/30 text-neutral-200 hover:border-white"
                            }`}
                          >
                            {saved ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          </button>
                          <NetflixRateButton
                            targetKey={`video:${vid}`}
                            variant="circle"
                            sizeClassName="h-6 w-6"
                            align="left"
                          />
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      {item.subtitles.slice(0, 2).map((sub) => (
                        <span
                          key={sub}
                          className="rounded-xs border border-white/20 px-1 py-0.5 text-[9px] font-bold text-neutral-300"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByDirection("right")}
          aria-label={`Scroll ${titleText} right`}
          className={`absolute top-0 right-0 bottom-2 z-30 hidden w-12 cursor-pointer items-center justify-center bg-[#141414]/80 text-white transition hover:bg-[#141414]/95 md:flex ${
            canScrollRight
              ? "opacity-90 group-hover/rail:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
}

export function CuratedShelvesSection({
  eraFilter,
  shortOnly,
  selectedMembers,
  subIdOnly,
  activeMemberId,
}: {
  eraFilter: string;
  shortOnly: boolean;
  selectedMembers: string[];
  subIdOnly: boolean;
  activeMemberId: string;
}) {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  const matchesFilters = (item: CuratedShelfItem) => {
    if (eraFilter !== "All" && item.era !== eraFilter) return false;
    if (shortOnly && (item.durationMinutes === undefined || item.durationMinutes > 15)) {
      return false;
    }
    if (subIdOnly && !item.subtitles.includes("ID") && !item.isIndonesiaCollab) {
      return false;
    }
    if (selectedMembers.length > 0 && !item.featuredMembers.includes("all")) {
      const hasAll = selectedMembers.every((m) =>
        item.featuredMembers.includes(m.toLowerCase()),
      );
      if (!hasAll) return false;
    }
    return true;
  };

  return (
    <div className="space-y-6">
      {CURATED_HEARTFLIX_SHELVES.map((shelf) => {
        const items = shelf.items
          .filter(matchesFilters)
          .sort((a, b) => {
            if (activeMemberId === "s2u") return 0;
            const aMatch = a.featuredMembers.includes(activeMemberId) ? 1 : 0;
            const bMatch = b.featuredMembers.includes(activeMemberId) ? 1 : 0;
            return bMatch - aMatch;
          });

        if (items.length === 0) return null;

        return (
          <CuratedShelfRow
            key={shelf.id}
            shelf={shelf}
            items={items}
            isId={isId}
            activeMemberId={activeMemberId}
          />
        );
      })}
    </div>
  );
}
