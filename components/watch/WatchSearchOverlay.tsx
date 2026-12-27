"use client";

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  Clock,
  ExternalLink,
  Loader2,
  Play,
  Plus,
  Search,
  Sparkles,
  Subtitles,
  X,
} from "lucide-react";
import {
  VIBE_CHIPS,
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

const MEMBER_PILLS = ["jiwoo", "carmen", "yuha", "stella", "juun", "a-na", "ian", "ye-on"];

export function WatchSearchOverlay() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const {
    searchOpen,
    setSearchOpen,
    series,
    shorts,
    isInMyList,
    toggleMyList,
    activeProfileId,
    getProfileDisplay,
    watchHistory,
  } = useWatch();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SearchCategoryFilter>("all");
  const [member, setMember] = useState<string>("all");
  const [under15Min, setUnder15Min] = useState(false);
  const [subIdOnly, setSubIdOnly] = useState(false);
  const [includeShorts, setIncludeShorts] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const [aiPickIds, setAiPickIds] = useState<Map<string, string>>(new Map());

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

  const { intent, collections, videos, shorts: matchedShorts } = useMemo(
    () =>
      searchHeartflixExact({
        query: deferredQuery,
        coreSeries: series,
        shortsList: shorts,
        categoryFilter: category,
        memberFilter: member,
        under15Min,
        subIdOnly,
        includeShorts,
      }),
    [deferredQuery, series, shorts, category, member, under15Min, subIdOnly, includeShorts],
  );

  if (!searchOpen) return null;

  const hasActiveSearch =
    Boolean(query.trim()) ||
    category !== "all" ||
    member !== "all" ||
    under15Min ||
    subIdOnly;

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

  const askAiCurator = async () => {
    const clean = query.trim();
    if (!clean || aiLoading) return;
    setAiLoading(true);
    setAiNote(null);
    try {
      const profile = getProfileDisplay(activeProfileId);
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: clean,
          activeProfile: profile.name,
          watchedIds: watchHistory.map((h) => h.videoId).slice(-25),
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = (await res.json()) as {
        intro?: string;
        picks?: { id: string; reason: string }[];
      };
      setAiNote(data.intro || (isId ? "Pilihan AI paling cocok:" : "Best AI matches:"));
      setAiPickIds(new Map((data.picks ?? []).map((p) => [p.id, p.reason])));
    } catch {
      setAiNote(
        isId
          ? "Menampilkan hasil paling cocok dari katalog lokal."
          : "Showing closest matches from the catalog.",
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 transition-opacity duration-200"
      role="dialog"
      aria-modal="true"
      aria-label="Search Heartflix catalog"
    >
      <div className="mx-auto flex h-full max-w-6xl flex-col px-4 pt-5 pb-6 sm:px-8">
        {/* Search Input Row */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2.5 border-b border-white/15 pb-3.5"
        >
          <Search className="h-5 w-5 shrink-0 text-neutral-400" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setAiNote(null);
              setAiPickIds(new Map());
            }}
            placeholder={
              isId
                ? 'Cari apa saja: "carmen bali sub id", "studio choom", "weverse live", "ep 1"...'
                : 'Search anything: "carmen bali sub id", "studio choom", "weverse live", "ep 1"...'
            }
            className="w-full bg-transparent text-base font-medium text-white placeholder:text-neutral-500 focus:outline-none sm:text-xl"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setAiNote(null);
                setAiPickIds(new Map());
              }}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-300 transition hover:bg-white/10 hover:text-white"
              aria-label={isId ? "Hapus pencarian" : "Clear search query"}
            >
              <X className="h-5 w-5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-[4px] border border-white/20 px-3 text-xs font-semibold text-neutral-200 transition hover:bg-white/10 hover:text-white"
          >
            {isId ? "Tutup" : "Close"}
          </button>
        </form>

        {/* Precision Filter Controls (Category + Member + Duration + Sub ID + Shorts) */}
        <div className="mt-3 space-y-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {CATEGORY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`shrink-0 cursor-pointer rounded-full px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                  category === tab.id
                    ? "bg-white text-black"
                    : "border border-white/20 bg-[#1b1b1b] text-neutral-300 hover:border-white/50 hover:text-white"
                }`}
              >
                {isId ? tab.labelId : tab.labelEn}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <select
              value={member}
              onChange={(e) => setMember(e.target.value)}
              aria-label="Filter member"
              className="cursor-pointer rounded-full border border-white/20 bg-[#1b1b1b] px-3 py-1 text-[11px] font-semibold text-white outline-none"
            >
              <option value="all">{isId ? "Semua Member" : "All Members"}</option>
              {MEMBER_PILLS.map((m) => (
                <option key={m} value={m}>
                  {m.toUpperCase()}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setUnder15Min((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                under15Min
                  ? "border-[#e50914] bg-[#e50914] text-white"
                  : "border-white/20 bg-[#1b1b1b] text-neutral-300 hover:border-white/50"
              }`}
            >
              <Clock className="h-3 w-3" /> {isId ? "< 15 mnt" : "< 15 min"}
            </button>

            <button
              type="button"
              onClick={() => setSubIdOnly((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                subIdOnly
                  ? "border-white bg-red-600 text-white"
                  : "border-white/20 bg-[#1b1b1b] text-neutral-300 hover:border-white/50"
              }`}
            >
              <Subtitles className="h-3 w-3" /> Sub ID
            </button>

            <button
              type="button"
              onClick={() => setIncludeShorts((v) => !v)}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                includeShorts
                  ? "border-white bg-white text-black"
                  : "border-white/20 bg-[#1b1b1b] text-neutral-300 hover:border-white/50"
              }`}
            >
              Shorts ({shorts.length})
            </button>

            {query.trim().length >= 3 && (
              <button
                type="button"
                onClick={() => void askAiCurator()}
                disabled={aiLoading}
                className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#e50914] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#f40612] disabled:opacity-50"
              >
                {aiLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                {isId ? "Cocokkan AI" : "AI Match"}
              </button>
            )}
          </div>

          {intent.detectedBadges.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span className="font-semibold text-neutral-400">
                {isId ? "Terdeteksi otomatis:" : "Auto-detected:"}
              </span>
              {intent.detectedBadges.map((b) => (
                <span
                  key={b}
                  className="rounded bg-white/15 px-2 py-0.5 font-bold text-emerald-300"
                >
                  {b}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Results Feed */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {aiNote && (
            <div className="mb-4 rounded-[4px] border border-[#e50914]/40 bg-[#e50914]/10 p-3 text-xs text-neutral-100">
              <p className="font-semibold">{aiNote}</p>
            </div>
          )}

          {!hasActiveSearch ? (
            <div className="space-y-6">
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
                  {isId ? "Pencarian Populer" : "Popular Searches"}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {[
                    "Chat Hearts2Hearts",
                    "Studio Choom",
                    "Weverse Live",
                    "Carmen Bali",
                    "Idol's Table",
                    "Amazing Saturday",
                    "Hearts Chase EP.1",
                    "Lemon Tang Music Show",
                    "Jakarta Fanmeeting",
                    "HeartsPod",
                  ].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setQuery(tag)}
                      className="cursor-pointer rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-white/35 hover:bg-white/15"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                  {isId ? "Serial Utama" : "Core Series"}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {series.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/watch/series/${s.slug}`}
                      onClick={() => setSearchOpen(false)}
                      className="group flex items-center justify-between rounded-[4px] border border-white/10 bg-[#1a1a1a] p-3 transition hover:border-white/35 hover:bg-[#222]"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">
                          {s.title}
                        </p>
                        <p className="mt-0.5 text-xs text-neutral-400">
                          {s.episodes.length} episode · {s.category}
                        </p>
                      </div>
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-neutral-500 transition group-hover:text-white" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          ) : collections.length === 0 && videos.length === 0 && matchedShorts.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-base font-medium text-neutral-200">
                {isId
                  ? `Tidak ada hasil tepat untuk "${query.trim()}".`
                  : `No exact results for "${query.trim()}".`}
              </p>
              <p className="mt-2 text-xs text-neutral-400">
                {isId
                  ? "Coba klik tombol 'Cocokkan AI' di atas atau longgarkan filter."
                  : "Try clicking 'AI Match' above or loosening a filter."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setMember("all");
                  setUnder15Min(false);
                  setSubIdOnly(false);
                }}
                className="mt-4 cursor-pointer rounded bg-white px-4 py-2 text-xs font-bold text-black hover:bg-neutral-200"
              >
                {isId ? "Reset Filter" : "Reset Filters"}
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Matched Series & Collections */}
              {collections.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                    {isId ? "Serial & Koleksi" : "Series & Collections"} ({collections.length})
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {collections.map((c) => (
                      <Link
                        key={c.id}
                        href={c.href}
                        onClick={() => setSearchOpen(false)}
                        className="flex items-center gap-3 rounded-[4px] border border-white/10 bg-[#1a1a1a] p-2.5 transition hover:border-white/35 hover:bg-[#232323]"
                      >
                        <img
                          src={c.poster}
                          alt={c.title}
                          className="h-14 w-24 shrink-0 rounded-[3px] object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{c.title}</p>
                          <p className="mt-0.5 text-xs text-neutral-400">{c.subtitle}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Videos & Episodes */}
              {videos.length > 0 && (
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                      {isId ? "Video & Episode" : "Videos & Episodes"} ({videos.length})
                    </h3>
                    <Link
                      href={`/watch/search?q=${encodeURIComponent(query.trim())}`}
                      onClick={() => setSearchOpen(false)}
                      className="text-xs font-medium text-neutral-300 underline-offset-4 hover:text-white hover:underline"
                    >
                      {isId ? "Lihat halaman penuh" : "Open full page"}
                    </Link>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {videos.slice(0, 24).map((v) => {
                      const saved = v.youtubeId ? isInMyList("episode", v.youtubeId) : false;
                      const aiReason = v.youtubeId ? aiPickIds.get(v.youtubeId) : undefined;
                      const cardContent = (
                        <div className="relative aspect-video w-full overflow-hidden bg-black">
                          <img
                            src={v.thumbnail}
                            alt={v.title}
                            loading="lazy"
                            className="h-full w-full scale-[1.03] object-cover transition duration-300 group-hover:scale-[1.07]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                          {v.duration !== "0:00" && (
                            <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-medium text-neutral-200 tabular-nums">
                              {v.duration}
                            </span>
                          )}
                          {v.subs.includes("ID") && (
                            <span className="absolute top-2 left-2 rounded-[2px] bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold text-white">
                              SUB ID
                            </span>
                          )}
                          <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-lg">
                              {v.external ? (
                                <ExternalLink className="h-4 w-4" />
                              ) : (
                                <Play className="ml-0.5 h-4 w-4 fill-black" />
                              )}
                            </span>
                          </span>
                        </div>
                      );

                      return (
                        <div
                          key={v.id}
                          className="group flex flex-col overflow-hidden rounded-[4px] border border-white/10 bg-[#1a1a1a] transition hover:border-white/30"
                        >
                          {v.external ? (
                            <a href={v.href} target="_blank" rel="noopener noreferrer">
                              {cardContent}
                            </a>
                          ) : (
                            <Link href={v.href} onClick={() => setSearchOpen(false)}>
                              {cardContent}
                            </Link>
                          )}
                          <div className="flex flex-1 flex-col justify-between p-3">
                            <div>
                              <p className="truncate text-[11px] font-medium text-neutral-400">
                                {v.series}
                                {v.episodeNumber ? ` · EP.${v.episodeNumber}` : ""}
                              </p>
                              <p className="mt-1 line-clamp-2 text-sm font-medium text-white">
                                {v.title}
                              </p>
                              {aiReason && (
                                <p className="mt-1 text-[11px] text-amber-300">{aiReason}</p>
                              )}
                            </div>
                            <div className="mt-2.5 flex items-center gap-2">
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
                                  onClick={() => setSearchOpen(false)}
                                  className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-xs font-bold text-black hover:bg-neutral-200"
                                >
                                  <Play className="h-3 w-3 fill-black" /> {isId ? "Tonton" : "Play"}
                                </Link>
                              )}
                              {v.youtubeId && (
                                <button
                                  type="button"
                                  onClick={() => toggleMyList("episode", v.youtubeId!)}
                                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-white/20 px-2 py-1 text-xs text-neutral-300 hover:border-white/50 hover:text-white"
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
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Matched Shorts */}
              {matchedShorts.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                    Shorts ({matchedShorts.length})
                  </h3>
                  <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-6">
                    {matchedShorts.map((sh) => (
                      <Link
                        key={sh.videoId}
                        href={`/watch/shorts?v=${sh.videoId}`}
                        onClick={() => setSearchOpen(false)}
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
                          <p className="absolute inset-x-2 bottom-2 line-clamp-2 text-[10px] font-semibold text-white">
                            {sh.title.replace(/#\S+/g, "").trim() || sh.title}
                          </p>
                        </div>
                      </Link>
                    ))}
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
