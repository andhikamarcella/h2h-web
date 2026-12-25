"use client";

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play, Search, X, ArrowUpRight, Plus, Check } from "lucide-react";
import { VIBE_CHIPS, searchWatchSmart } from "@/lib/watch/search-index";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useWatch } from "./WatchContext";

export function WatchSearchOverlay() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const {
    searchOpen,
    setSearchOpen,
    series,
    episodes,
    openInfoModal,
    isInMyList,
    toggleMyList,
  } = useWatch();
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (!searchOpen) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [searchOpen, setSearchOpen]);

  const { matchedSeries, matchedEpisodes } = useMemo(
    () => searchWatchSmart(deferredQuery, series, episodes),
    [deferredQuery, series, episodes],
  );

  if (!searchOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    setSearchOpen(false);
    router.push(
      trimmed
        ? `/watch/search?q=${encodeURIComponent(trimmed)}`
        : "/watch/search",
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/90 transition-opacity duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Search Heartflix catalog"
    >
      <div className="mx-auto flex h-full max-w-6xl flex-col px-4 pt-6 pb-8 sm:px-8">
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-3 border-b border-white/15 pb-4"
        >
          <Search className="h-5 w-5 shrink-0 text-neutral-400" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isId
                ? "Cari judul, member, atau episode..."
                : "Search titles, members, or episodes..."
            }
            className="w-full bg-transparent text-lg font-medium text-white placeholder:text-neutral-500 focus:outline-none sm:text-2xl"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-neutral-300 touch-manipulation transition hover:bg-white/10 hover:text-white active:scale-90"
              aria-label={isId ? "Hapus pencarian" : "Clear search query"}
            >
              <X className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="flex h-10 shrink-0 items-center justify-center rounded-md border border-white/20 px-3 text-xs font-semibold tracking-wide text-neutral-200 touch-manipulation transition hover:bg-white/10 hover:text-white active:scale-95"
          >
            {isId ? "Tutup" : "Close"}
          </button>
        </form>

        <div className="mt-6 flex-1 overflow-y-auto pr-1">
          {!query.trim() ? (
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                  {isId ? "Jelajahi Serial" : "Browse Series"}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {series.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/watch/series/${s.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="group flex items-center justify-between rounded-md border border-white/10 bg-[#1c1c1c] p-3.5 transition hover:border-white/30 hover:bg-[#242424]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {s.title}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-400">
                          {s.episodes.length} episodes · {s.category}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-500 transition group-hover:text-white" />
                    </Link>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                  {isId ? "Cari Berdasarkan Suasana" : "Browse by Vibe"}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {VIBE_CHIPS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setQuery(chip.query)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-[#1f1f1f] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:border-white hover:bg-[#e50914]"
                    >
                      <span>{chip.emoji}</span>
                      {chip.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                  {isId ? "Pencarian Cepat" : "Quick Searches"}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {[
                    "Hearts Chase",
                    "S2cret Diary",
                    "Crunchy",
                    "Holiday Vlog",
                    "Carmen",
                    "Jiwoo",
                    "Ian",
                    "Recording",
                    "Showcase",
                  ].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-white/35 hover:bg-white/15"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : matchedSeries.length === 0 && matchedEpisodes.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-neutral-200">
                {isId
                  ? `Tidak ada hasil untuk "${query.trim()}".`
                  : `No results for "${query.trim()}".`}
              </p>
              <p className="mt-2 text-sm text-neutral-400">
                {isId
                  ? "Coba judul atau nama member lain."
                  : "Try another title or member name."}
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {matchedSeries.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                    Series ({matchedSeries.length})
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {matchedSeries.map((s) => (
                      <Link
                        key={s.slug}
                        href={`/watch/series/${s.slug}`}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 rounded-md border border-white/10 bg-[#1b1b1b] p-3 transition hover:border-white/30 hover:bg-[#252525]"
                      >
                        <img
                          src={`https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                          alt={s.title}
                          className="h-14 w-24 shrink-0 rounded object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {s.title}
                          </p>
                          <p className="mt-0.5 text-xs text-neutral-400">
                            {s.episodes.length} episodes
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {matchedEpisodes.length > 0 && (
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                      Episodes ({matchedEpisodes.length})
                    </h3>
                    <Link
                      href={`/watch/search?q=${encodeURIComponent(query.trim())}`}
                      onClick={() => setSearchOpen(false)}
                      className="text-xs font-medium text-neutral-300 underline-offset-4 hover:text-white hover:underline"
                    >
                      View all results
                    </Link>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {matchedEpisodes.slice(0, 18).map((ep) => {
                      const saved = isInMyList("episode", ep.videoId);
                      return (
                        <div
                          key={ep.videoId}
                          className="group flex flex-col overflow-hidden rounded-md border border-white/10 bg-[#1a1a1a] transition hover:border-white/25 hover:bg-[#222222]"
                        >
                          <Link
                            href={`/watch/player/${ep.videoId}`}
                            onClick={() => setSearchOpen(false)}
                            className="relative aspect-video w-full overflow-hidden bg-black"
                          >
                            <img
                              src={ep.thumbnailFallback}
                              alt={ep.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                            <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-neutral-200 tabular-nums">
                              {ep.duration}
                            </span>
                            <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-lg">
                                <Play className="ml-0.5 h-4 w-4 fill-black" />
                              </span>
                            </span>
                          </Link>
                          <div className="flex flex-1 flex-col justify-between p-3">
                            <div>
                              <p className="text-[11px] font-medium text-neutral-400">
                                {ep.seriesTitle}
                                {ep.episodeNumber !== undefined
                                  ? ` · EP.${ep.episodeNumber}`
                                  : ""}
                              </p>
                              <Link
                                href={`/watch/player/${ep.videoId}`}
                                onClick={() => setSearchOpen(false)}
                                className="mt-1 line-clamp-2 text-sm font-medium text-white hover:underline"
                              >
                                {ep.title}
                              </Link>
                            </div>
                            <div className="mt-3 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleMyList("episode", ep.videoId)}
                                className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-xs text-neutral-300 transition hover:border-white/40 hover:text-white"
                              >
                                {saved ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" /> {isId ? "Tersimpan" : "Saved"}
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5" /> {isId ? "Daftar" : "My List"}
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSearchOpen(false);
                                  openInfoModal(ep.seriesSlug, ep.videoId);
                                }}
                                className="rounded border border-white/15 px-2 py-1 text-xs text-neutral-300 transition hover:border-white/40 hover:text-white"
                              >
                                {isId ? "Detail" : "Details"}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
