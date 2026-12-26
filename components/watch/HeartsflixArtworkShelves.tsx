"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  ERA_POSTER_CARDS,
  HEARTSFLIX_ARTWORK_SHELVES,
  HEARTSFLIX_BRAND_ASSETS,
  WHATS_NEW_ARTWORK_ITEMS,
  type ArtworkCollectionShelf,
} from "@/lib/watch/heartsflix-assets";
import { useAppState } from "@/components/providers/AppStateProvider";

export function HeartsflixEraRow({
  activeEra,
  onSelectEra,
}: {
  activeEra: string;
  onSelectEra: (era: string) => void;
}) {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  return (
    <section className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-14">
      <div className="mb-2.5 flex items-baseline justify-between gap-3">
        <h2 className="text-[16px] font-semibold tracking-tight text-[#e5e5e5] sm:text-[18px] lg:text-[21px]">
          {isId ? "Tonton Berdasarkan Era" : "Watch by Era"}
        </h2>
        {activeEra !== "All" && (
          <button
            type="button"
            onClick={() => onSelectEra("All")}
            className="cursor-pointer text-xs font-semibold text-neutral-400 hover:text-white"
          >
            {isId ? "Tampilkan Semua" : "Show All"}
          </button>
        )}
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] sm:gap-3.5 [&::-webkit-scrollbar]:hidden">
        {ERA_POSTER_CARDS.map((card) => {
          const active = activeEra.toLowerCase() === card.eraKey.toLowerCase();
          return (
            <Link
              key={card.eraKey}
              href={`/watch/collection/${card.slug}`}
              onClick={() => onSelectEra(card.eraKey)}
              className="group flex w-[88px] shrink-0 cursor-pointer flex-col items-center gap-1.5 text-center sm:w-[112px] lg:w-[126px]"
            >
              <div
                className={`relative aspect-square w-full overflow-hidden rounded-2xl border bg-[#1a1a1a] transition duration-200 group-hover:scale-[1.03] ${
                  active
                    ? "border-white ring-2 ring-[#e50914]"
                    : "border-white/15 group-hover:border-white/50"
                }`}
              >
                <img
                  src={card.image}
                  alt={card.label}
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="h-full w-full object-cover select-none"
                />
                <span className="absolute right-1.5 bottom-1.5 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                  {card.count}
                </span>
              </div>
              <span
                className={`w-full truncate text-[11px] font-semibold transition sm:text-xs ${
                  active ? "text-white" : "text-neutral-300 group-hover:text-white"
                }`}
              >
                {card.label}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function PosterShelfRow({
  shelf,
  isId,
}: {
  shelf: ArtworkCollectionShelf;
  isId: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScroll = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    updateScroll();
    const ro = new ResizeObserver(updateScroll);
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateScroll]);

  const scrollDir = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({
      left: (dir === "left" ? -1 : 1) * Math.max(280, Math.round(el.clientWidth * 0.8)),
      behavior: "smooth",
    });
  };

  const title = isId ? shelf.titleId : shelf.titleEn;
  const subtitle = isId ? shelf.subtitleId : shelf.subtitleEn;

  return (
    <section className="hf-rail-section relative">
      <div className="mx-auto mb-2.5 flex max-w-[1600px] items-end justify-between gap-3 px-4 sm:px-8 lg:px-14">
        <div className="min-w-0">
          <h2 className="truncate text-[16px] font-semibold tracking-tight text-[#e5e5e5] sm:text-[18px] lg:text-[21px]">
            {title}
          </h2>
          <p className="truncate text-xs text-neutral-400">{subtitle}</p>
        </div>

        {(canScrollLeft || canScrollRight) && (
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollDir("left")}
              disabled={!canScrollLeft}
              aria-label={`Scroll ${title} left`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1f1f1f] text-white transition hover:border-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollDir("right")}
              disabled={!canScrollRight}
              aria-label={`Scroll ${title} right`}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#1f1f1f] text-white transition hover:border-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      <div className="group/poster relative mx-auto max-w-[1600px]">
        <button
          type="button"
          onClick={() => scrollDir("left")}
          aria-label={`Scroll ${title} left`}
          className={`absolute top-0 bottom-2 left-0 z-30 hidden w-12 cursor-pointer items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollLeft
              ? "opacity-0 group-hover/poster:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-8 w-8" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScroll}
          className="flex gap-1.5 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] sm:gap-2 sm:px-8 lg:px-14 [&::-webkit-scrollbar]:hidden"
        >
          {shelf.items.map((item, idx) => (
            <Link
              key={item.id}
              href={item.href}
              className="group w-[196px] shrink-0 sm:w-[232px] lg:w-[258px]"
            >
              <div className="hf-skeleton relative aspect-video w-full overflow-hidden rounded-[4px] bg-[#181818] transition duration-200 group-hover:scale-[1.03] group-hover:ring-1 group-hover:ring-white/45">
                <img
                  src={item.image}
                  alt={item.title}
                  loading={idx < 4 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  onLoad={(e) => e.currentTarget.parentElement?.classList.remove("hf-skeleton")}
                  onError={(e) => e.currentTarget.parentElement?.classList.remove("hf-skeleton")}
                  className="h-full w-full object-cover select-none transition duration-300 group-hover:scale-[1.04]"
                />
                {item.badge && (
                  <span className="absolute top-1.5 left-1.5 rounded-[2px] bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold tracking-wide text-white uppercase">
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="mt-1.5 truncate text-xs font-medium text-neutral-300 group-hover:text-white sm:text-[13px]">
                {item.title}
              </p>
            </Link>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollDir("right")}
          aria-label={`Scroll ${title} right`}
          className={`absolute top-0 right-0 bottom-2 z-30 hidden w-12 cursor-pointer items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollRight
              ? "opacity-0 group-hover/poster:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
}

export function HeartsflixArtworkShelves() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  const whatsNewShelf: ArtworkCollectionShelf = {
    id: "whats-new-featured",
    titleId: "Sorotan Terbaru",
    titleEn: "What's New",
    subtitleId: "Cuplikan terbaru dari BH2ND, vlog, variety & panggung",
    subtitleEn: "Latest highlights from BH2ND, vlogs, variety & stages",
    items: WHATS_NEW_ARTWORK_ITEMS,
  };

  return (
    <div className="space-y-5">
      <PosterShelfRow shelf={whatsNewShelf} isId={isId} />
      {HEARTSFLIX_ARTWORK_SHELVES.map((shelf) => (
        <PosterShelfRow key={shelf.id} shelf={shelf} isId={isId} />
      ))}

      {/* Group Banner Card using local Heartsflix artwork (clean Netflix feature card) */}
      <section className="mx-auto max-w-[1600px] px-4 pt-2 sm:px-8 lg:px-14">
        <Link
          href="/members"
          className="group relative block overflow-hidden rounded-[4px] border border-white/10 bg-[#181818]"
        >
          <div className="relative aspect-[16/7] w-full overflow-hidden bg-black sm:aspect-[21/7]">
            <img
              src={HEARTSFLIX_BRAND_ASSETS.groupBanner}
              alt="Hearts2Hearts"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/90 via-[#141414]/45 to-transparent" />
            <div className="absolute inset-y-0 left-0 flex flex-col justify-center p-5 sm:p-8">
              <img
                src={HEARTSFLIX_BRAND_ASSETS.h2hAltLogo}
                alt="Hearts2Hearts Logo"
                loading="lazy"
                draggable={false}
                className="h-7 w-auto self-start object-contain sm:h-10"
              />
              <p className="mt-2 max-w-md text-xs text-neutral-200/90 sm:text-sm">
                {isId
                  ? "Kenali profil lengkap 8 member Hearts2Hearts & koleksi diskografi."
                  : "Explore all 8 Hearts2Hearts member profiles & full discography."}
              </p>
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#e50914] sm:text-xs">
                {isId ? "Lihat Profil Member →" : "View Member Profiles →"}
              </span>
            </div>
          </div>
        </Link>
      </section>
    </div>
  );
}
