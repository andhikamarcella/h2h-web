"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Eye, MapPin, Play, Plus } from "lucide-react";
import {
  CURATED_HEARTFLIX_SHELVES,
  getCuratedItemTitle,
  type CuratedShelfItem,
} from "@/lib/watch/curated-shelves";
import { parseDurationToSeconds, type WatchEpisode } from "@/lib/watch/catalog";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { useAppState } from "@/components/providers/AppStateProvider";
import { NetflixRateButton, RatingScoreBadge } from "./NetflixRateButton";
import { useRatings } from "./RatingsContext";
import { useWatch } from "./WatchContext";

const ID_FILTERS = [
  { id: "all", labelId: "Semua", labelEn: "All" },
  { id: "jakarta", labelId: "Jakarta & Konser", labelEn: "Jakarta & Concerts" },
  { id: "bali", labelId: "Vlog Bali", labelEn: "Bali Vlogs" },
  { id: "collab", labelId: "Kolaborasi & Media", labelEn: "Collabs & Media" },
  { id: "scarlett", labelId: "Scarlett", labelEn: "Scarlett" },
  { id: "carmen", labelId: "Fokus Carmen", labelEn: "Carmen Focus" },
] as const;

function toWatchEpisode(item: CuratedShelfItem, isId: boolean): WatchEpisode {
  const title = getCuratedItemTitle(item, isId);
  return {
    videoId: item.youtubeId || item.id,
    title,
    seriesSlug: "stages-specials",
    seriesTitle: isId ? "Hearts2Hearts di Indonesia" : "Hearts2Hearts in Indonesia",
    duration: item.duration || "0:00",
    durationSeconds:
      parseDurationToSeconds(item.duration || "") ||
      (item.durationMinutes ?? 0) * 60,
    thumbnail: `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
    thumbnailFallback: `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
    youtubeUrl: `https://www.youtube.com/watch?v=${item.youtubeId}`,
    description:
      item.channel ||
      (item.location ? `${item.location} · ${item.era}` : item.era),
    members: item.featuredMembers.filter((m) => m !== "all"),
  };
}

export function IndonesiaHubClient() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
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
  const { getSummary } = useRatings();

  const [filter, setFilter] = useState<(typeof ID_FILTERS)[number]["id"]>("all");
  const [copied, setCopied] = useState(false);
  const hoverTimerRef = useRef<number | null>(null);

  const allItems = useMemo<CuratedShelfItem[]>(() => {
    const seen = new Set<string>();
    const list: CuratedShelfItem[] = [];
    for (const shelf of CURATED_HEARTFLIX_SHELVES) {
      for (const item of shelf.items) {
        if (!item.youtubeId || seen.has(item.youtubeId)) continue;
        if (item.isIndonesiaCollab || shelf.id === "indonesia-hub") {
          seen.add(item.youtubeId);
          list.push(item);
        }
      }
    }
    return list;
  }, []);

  const filtered = useMemo(() => {
    return allItems.filter((item) => {
      const hay = `${item.channel ?? ""} ${item.location ?? ""} ${item.tags.join(" ")}`.toLowerCase();
      if (filter === "jakarta") return hay.includes("jakarta") || hay.includes("concert") || hay.includes("festival");
      if (filter === "bali") return hay.includes("bali");
      if (filter === "scarlett") return hay.includes("scarlett");
      if (filter === "carmen") return item.featuredMembers.includes("carmen");
      if (filter === "collab") {
        return (
          hay.includes("collab") ||
          hay.includes("interview") ||
          hay.includes("media") ||
          hay.includes("irene") ||
          hay.includes("afif") ||
          hay.includes("bahasa")
        );
      }
      return true;
    });
  }, [allItems, filter]);

  const handleCopyShare = () => {
    void navigator.clipboard?.writeText(`${window.location.origin}/watch/indonesia`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const openCardPreview = (
    item: CuratedShelfItem,
    el: HTMLElement | null,
    forceSheet = false,
  ) => {
    if (!item.youtubeId) return;
    const ep = toWatchEpisode(item, isId);
    const isSmall = typeof window !== "undefined" && window.innerWidth < 1024;
    if (forceSheet || isSmall || !el) {
      openMobileSheet(ep);
      return;
    }
    const r = el.getBoundingClientRect();
    setActivePreviewId(ep.videoId);
    setHoverPreview({
      episode: ep,
      rect: { top: r.top, left: r.left, width: r.width, height: r.height },
      progress: getProgressForVideo(ep.videoId),
    });
  };

  return (
    <div className="mx-auto max-w-[1480px] px-4 pt-20 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <Link
        href="/watch"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {isId ? "Kembali ke Heartflix" : "Back to Heartflix"}
      </Link>

      {/* Hero Header */}
      <div className="rounded-[6px] border border-white/15 bg-gradient-to-r from-[#5a0b12] via-[#1f1f1f] to-[#141414] p-5 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-[3px] bg-white px-2.5 py-0.5 text-[10px] font-bold text-red-700">
              <span className="inline-block h-2 w-3 overflow-hidden rounded-[1px] border border-black/15">
                <span className="block h-1/2 bg-[#dc2626]" />
                <span className="block h-1/2 bg-white" />
              </span>
              {isId ? "KOLEKSI INDONESIA" : "INDONESIA HUB"}
            </span>
            <h1 className="heartflix-display mt-2.5 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {isId ? "Hearts2Hearts di Indonesia" : "Hearts2Hearts in Indonesia"}
            </h1>
            <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-neutral-200/85 sm:text-sm">
              {isId
                ? `${allItems.length} video terverifikasi — fanmeeting Jakarta, LaLaLa Festival, vlog Bali bareng Carmen, Scarlett, wawancara media, dan kolaborasi kreator lokal.`
                : `${allItems.length} verified videos — Jakarta fanmeeting, LaLaLa Festival, Bali vlogs with Carmen, Scarlett, media interviews, and local creator collabs.`}
            </p>
          </div>

          <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:flex sm:w-auto">
            {filtered[0]?.youtubeId && (
              <Link
                href={`/watch/player/${filtered[0].youtubeId}`}
                onClick={() => triggerMobilePlayFullscreen()}
                className="inline-flex items-center justify-center gap-1.5 rounded-[4px] bg-white px-4 py-2.5 text-xs font-bold text-black hover:bg-neutral-200 sm:py-2"
              >
                <Play className="h-3.5 w-3.5 fill-black" />
                {isId ? "Putar Maraton" : "Play Marathon"}
              </Link>
            )}
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 sm:py-2"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied
                ? isId
                  ? "Disalin"
                  : "Link Copied"
                : isId
                  ? "Bagikan"
                  : "Share Hub"}
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="mt-5 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden">
          {ID_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                filter === f.id
                  ? "bg-white text-black"
                  : "border border-white/25 bg-black/40 text-neutral-200 hover:border-white"
              }`}
            >
              {isId ? f.labelId : f.labelEn}
            </button>
          ))}
        </div>
      </div>

      {/* Video Grid with Working Desktop Hover Preview & Mobile Preview Sheet */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((item) => {
          const title = getCuratedItemTitle(item, isId);
          const videoId = item.youtubeId || "";
          const saved = isInMyList("episode", videoId);
          return (
            <article
              key={item.id}
              onMouseEnter={(e) => {
                if (effectiveEcoMode || !settings.hoverPreview) return;
                if (typeof window !== "undefined" && !window.matchMedia("(hover: hover)").matches) {
                  return;
                }
                const targetEl = e.currentTarget;
                if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
                hoverTimerRef.current = window.setTimeout(() => {
                  openCardPreview(item, targetEl, false);
                }, 420);
              }}
              onMouseLeave={() => {
                if (hoverTimerRef.current !== null) {
                  window.clearTimeout(hoverTimerRef.current);
                  hoverTimerRef.current = null;
                }
              }}
              className="hf-card-motion group flex flex-col overflow-hidden rounded-[4px] border border-white/10 bg-[#181818] hover:border-white/35"
            >
              <Link
                href={`/watch/player/${videoId}`}
                onClick={() => triggerMobilePlayFullscreen()}
                className="relative block aspect-video w-full overflow-hidden bg-black"
              >
                <img
                  src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
                  alt={title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full scale-[1.04] object-cover transition duration-300 group-hover:scale-[1.08]"
                />
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-[3px] bg-white px-1.5 py-0.5 text-[9px] font-bold text-red-700 shadow">
                  <span className="inline-block h-2 w-2.5 overflow-hidden rounded-[1px] border border-black/10">
                    <span className="block h-1/2 bg-[#dc2626]" />
                    <span className="block h-1/2 bg-white" />
                  </span>
                  ID
                </span>
                {item.duration && (
                  <span className="absolute right-2 bottom-2 rounded-[3px] bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    {item.duration}
                  </span>
                )}
                <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-[3px] bg-[#e50914] px-2 py-0.5 text-[10px] font-bold text-white">
                  <Play className="h-2.5 w-2.5 fill-white" /> {isId ? "Tonton" : "Watch"}
                </span>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-3.5">
                <div>
                  <Link
                    href={`/watch/player/${videoId}`}
                    onClick={() => triggerMobilePlayFullscreen()}
                    className="line-clamp-2 text-sm font-bold text-white hover:underline"
                  >
                    {title}
                  </Link>
                  <p className="mt-1 truncate text-xs text-neutral-400">
                    {item.channel || "Hearts2Hearts"}
                  </p>
                  <div className="mt-1">
                    <RatingScoreBadge summary={getSummary(`video:${videoId}`)} compact />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openCardPreview(item, e.currentTarget.closest("article"), true);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-[4px] border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white hover:text-black active:scale-95"
                    >
                      <Eye className="h-3 w-3" />
                      {isId ? "Pratinjau" : "Preview"}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMyList("episode", videoId);
                      }}
                      aria-label={saved ? "Remove from My List" : "Add to My List"}
                      title={saved ? (isId ? "Di Daftar Saya" : "In My List") : (isId ? "Tambah ke Daftar Saya" : "Add to My List")}
                      className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition active:scale-90 ${
                        saved
                          ? "border-white bg-white/20 text-white"
                          : "border-white/30 text-neutral-200 hover:border-white hover:text-white"
                      }`}
                    >
                      {saved ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                    </button>
                    <NetflixRateButton
                      targetKey={`video:${videoId}`}
                      variant="circle"
                      sizeClassName="h-7 w-7"
                      align="left"
                    />
                  </div>

                  {item.location ? (
                    <span className="inline-flex truncate items-center gap-0.5 text-[10px] text-neutral-400">
                      <MapPin className="h-3 w-3 shrink-0 text-[#e50914]" />
                      <span className="truncate">{item.location}</span>
                    </span>
                  ) : (
                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-300">
                      {item.era}
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
