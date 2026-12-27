"use client";

import React, { useDeferredValue, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Clock, ExternalLink, Play, Plus, Search, Subtitles } from "lucide-react";
import {
  searchHeartflixExact,
  type SearchCategoryFilter,
} from "@/lib/watch/search-index";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useWatch } from "./WatchContext";

const CATEGORY_TABS: { id: SearchCategoryFilter; labelId: string; labelEn: string }[] = [
  { id: "all", labelId: "Semua", labelEn: "All" },
  { id: "originals", labelId: "Originals", labelEn: "Originals" },
  { id: "variety", labelId: "Variety", labelEn: "Variety" },
  { id: "performances", labelId: "Performances", labelEn: "Performances" },
  { id: "music-shows", labelId: "Music Show", labelEn: "Music Shows" },
  { id: "weverse", labelId: "Weverse Live", labelEn: "Weverse Live" },
  { id: "indonesia", labelId: "Indonesia", labelEn: "Indonesia" },
  { id: "eras", labelId: "Arsip Era", labelEn: "Era Archive" },
];

export function WatchSearchClient() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState<SearchCategoryFilter>("all");
  const [under15Min, setUnder15Min] = useState(false);
  const [subIdOnly, setSubIdOnly] = useState(false);
  const [includeShorts, setIncludeShorts] = useState(true);

  const { series, shorts, isInMyList, toggleMyList } = useWatch();

  const { intent, collections, videos, shorts: matchedShorts } = useMemo(
    () =>
      searchHeartflixExact({
        query: deferredQuery,
        coreSeries: series,
        shortsList: shorts,
        categoryFilter: category,
        under15Min,
        subIdOnly,
        includeShorts,
      }),
    [deferredQuery, series, shorts, category, under15Min, subIdOnly, includeShorts],
  );

  const hasActive = Boolean(query.trim()) || category !== "all" || under15Min || subIdOnly;

  return (
    <div className="mx-auto max-w-[1480px] px-4 pt-20 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <div className="border-b border-white/10 pb-5">
        <p className="text-xs font-semibold tracking-[0.22em] text-neutral-400 uppercase">
          {isId ? "Pencarian Katalog Lengkap" : "Full Catalog Search"}
        </p>
        <div className="mt-3 flex items-center gap-3 rounded-[4px] border border-white/15 bg-[#1b1b1b] px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isId
                ? 'Cari serial, episode, member, atau suasana (mis. "carmen bali", "weverse live", "ep 1")...'
                : 'Search series, episodes, members, or vibe (e.g. "carmen bali", "weverse live", "ep 1")...'
            }
            className="w-full bg-transparent text-base text-white placeholder:text-neutral-500 focus:outline-none sm:text-lg"
          />
        </div>

        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORY_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCategory(t.id)}
              className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap transition ${
                category === t.id
                  ? "bg-white text-black"
                  : "border border-white/20 bg-[#1a1a1a] text-neutral-300 hover:border-white/50"
              }`}
            >
              {isId ? t.labelId : t.labelEn}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setUnder15Min((v) => !v)}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              under15Min
                ? "border-[#e50914] bg-[#e50914] text-white"
                : "border-white/20 bg-[#1a1a1a] text-neutral-300"
            }`}
          >
            <Clock className="h-3 w-3" /> {isId ? "< 15 mnt" : "< 15 min"}
          </button>
          <button
            type="button"
            onClick={() => setSubIdOnly((v) => !v)}
            className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              subIdOnly
                ? "border-white bg-red-600 text-white"
                : "border-white/20 bg-[#1a1a1a] text-neutral-300"
            }`}
          >
            <Subtitles className="h-3 w-3" /> Sub ID
          </button>
          <button
            type="button"
            onClick={() => setIncludeShorts((v) => !v)}
            className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold whitespace-nowrap ${
              includeShorts
                ? "border-white bg-white text-black"
                : "border-white/20 bg-[#1a1a1a] text-neutral-300"
            }`}
          >
            Shorts
          </button>
        </div>

        {intent.detectedBadges.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-neutral-400">
              {isId ? "Terdeteksi:" : "Detected:"}
            </span>
            {intent.detectedBadges.map((b) => (
              <span key={b} className="rounded bg-white/15 px-2 py-0.5 font-bold text-emerald-300">
                {b}
              </span>
            ))}
          </div>
        )}
      </div>

      {!hasActive ? (
        <div className="py-16 text-center">
          <p className="text-base text-neutral-300">
            {isId
              ? `Cari di seluruh 52 serial/koleksi, 742+ episode, dan ${shorts.length.toLocaleString()} Shorts.`
              : `Search across all 52 series/collections, 742+ episodes, and ${shorts.length.toLocaleString()} Shorts.`}
          </p>
        </div>
      ) : collections.length === 0 && videos.length === 0 && matchedShorts.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-base font-medium text-white">
            {isId
              ? `Tidak ada hasil untuk "${query.trim()}".`
              : `No results for "${query.trim()}".`}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {collections.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                {isId ? "Serial & Koleksi" : "Series & Collections"} ({collections.length})
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {collections.map((c) => (
                  <Link
                    key={c.id}
                    href={c.href}
                    className="flex items-center gap-3.5 rounded-[4px] border border-white/10 bg-[#1a1a1a] p-3 transition hover:border-white/35"
                  >
                    <img
                      src={c.poster}
                      alt={c.title}
                      className="h-16 w-28 shrink-0 rounded-[3px] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">{c.title}</p>
                      <p className="mt-0.5 text-xs text-neutral-400">{c.subtitle}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {videos.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                {isId ? "Video & Episode" : "Videos & Episodes"} ({videos.length})
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {videos.map((v) => {
                  const saved = v.youtubeId ? isInMyList("episode", v.youtubeId) : false;
                  const thumb = (
                    <div className="relative aspect-video w-full overflow-hidden bg-black">
                      <img
                        src={v.thumbnail}
                        alt={v.title}
                        loading="lazy"
                        className="h-full w-full scale-[1.03] object-cover"
                      />
                      {v.duration !== "0:00" && (
                        <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-neutral-200 tabular-nums">
                          {v.duration}
                        </span>
                      )}
                    </div>
                  );
                  return (
                    <article
                      key={v.id}
                      className="flex flex-col overflow-hidden rounded-[4px] border border-white/10 bg-[#1a1a1a]"
                    >
                      {v.external ? (
                        <a href={v.href} target="_blank" rel="noopener noreferrer">
                          {thumb}
                        </a>
                      ) : (
                        <Link href={v.href}>{thumb}</Link>
                      )}
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <p className="truncate text-[11px] text-neutral-400">
                            {v.series}
                            {v.episodeNumber ? ` · EP.${v.episodeNumber}` : ""}
                          </p>
                          <p className="mt-1 line-clamp-2 text-sm font-medium text-white">
                            {v.title}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          {v.external ? (
                            <a
                              href={v.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded bg-sky-500 px-2.5 py-1 text-xs font-bold text-white"
                            >
                              Mnet Plus <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <Link
                              href={v.href}
                              className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-xs font-semibold text-black hover:bg-neutral-200"
                            >
                              <Play className="h-3 w-3 fill-black" />
                              {isId ? "Tonton" : "Play"}
                            </Link>
                          )}
                          {v.youtubeId && (
                            <button
                              type="button"
                              onClick={() => toggleMyList("episode", v.youtubeId!)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/15 px-2.5 py-1 text-xs text-neutral-300 hover:border-white/40 hover:text-white"
                            >
                              {saved ? (
                                <>
                                  <Check className="h-3 w-3" /> {isId ? "Tersimpan" : "Saved"}
                                </>
                              ) : (
                                <>
                                  <Plus className="h-3 w-3" /> {isId ? "Daftar" : "My List"}
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {matchedShorts.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                Shorts ({matchedShorts.length})
              </h2>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {matchedShorts.map((sh) => (
                  <Link
                    key={sh.videoId}
                    href={`/watch/shorts?v=${sh.videoId}`}
                    className="group overflow-hidden rounded-[4px] border border-white/10 bg-[#1a1a1a]"
                  >
                    <div className="relative aspect-[9/16] w-full overflow-hidden bg-black">
                      <img
                        src={sh.thumbnailPortrait}
                        alt={sh.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                      <p className="absolute inset-x-2 bottom-2 line-clamp-2 text-[11px] font-semibold text-white">
                        {sh.title.replace(/#\S+/g, "").trim() || sh.title}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
