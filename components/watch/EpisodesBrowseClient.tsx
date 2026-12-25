"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, Play, Plus, Check, Info } from "lucide-react";
import type { SeriesSlug } from "@/lib/watch/catalog";
import { SCHEDULE_EVENTS } from "@/lib/data/schedule";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useWatch } from "./WatchContext";
import { formatReleaseDate, formatRemainingTime } from "./watch-helpers";

const MEMBER_FILTERS = [
  "All Members",
  "Jiwoo",
  "Carmen",
  "Yuha",
  "Stella",
  "Juun",
  "A-na",
  "Ian",
  "Ye-on",
];

type SortMode = "catalog" | "duration-desc" | "duration-asc";

export function EpisodesBrowseClient() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const {
    series,
    episodes,
    isInMyList,
    toggleMyList,
    openInfoModal,
    getProgressForVideo,
  } = useWatch();

  const [selectedSeries, setSelectedSeries] = useState<SeriesSlug | "all">(
    "all",
  );
  const [selectedMember, setSelectedMember] = useState<string>("All Members");
  const [sortMode, setSortMode] = useState<SortMode>("catalog");
  const [limit, setLimit] = useState<number>(48);

  const filtered = useMemo(() => {
    const base = episodes.filter((ep) => {
      if (selectedSeries !== "all" && ep.seriesSlug !== selectedSeries) {
        return false;
      }
      if (selectedMember !== "All Members") {
        const q = selectedMember.toLowerCase();
        const inTitle = ep.title.toLowerCase().includes(q);
        const inMembers = (ep.members ?? []).some((m) =>
          m.toLowerCase().includes(q),
        );
        if (!inTitle && !inMembers) return false;
      }
      return true;
    });

    if (sortMode === "duration-desc") {
      return [...base].sort((a, b) => b.durationSeconds - a.durationSeconds);
    }
    if (sortMode === "duration-asc") {
      return [...base].sort((a, b) => a.durationSeconds - b.durationSeconds);
    }
    return base;
  }, [episodes, selectedSeries, selectedMember, sortMode]);

  const visible = filtered.slice(0, limit);

  const [nowMs, setNowMs] = useState<number | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setNowMs(Date.now()), 0);
    return () => window.clearTimeout(t);
  }, []);

  const upcomingEvents = useMemo(() => {
    if (nowMs === null) return [];
    const todayIso = new Date(nowMs).toISOString().slice(0, 10);
    return SCHEDULE_EVENTS.filter((e) => e.date >= todayIso)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 3);
  }, [nowMs]);

  return (
    <div className="mx-auto max-w-[1480px] px-4 pt-20 pb-20 sm:px-8 md:pt-24 lg:px-14">
      {/* Coming Soon / Upcoming Milestones Strip */}
      {upcomingEvents.length > 0 && (
        <div className="mb-6 rounded-xl border border-white/10 bg-[#1a1a1a] p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-[#e50914] uppercase">
              <Calendar className="h-3.5 w-3.5" />
              {isId ? "Segera Hadir & Jadwal" : "Coming Soon & Milestones"}
            </p>
            <Link
              href="/schedule"
              className="text-xs font-semibold text-neutral-400 transition hover:text-white"
            >
              {isId ? "Kalender Lengkap" : "Full Calendar"} &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {upcomingEvents.map((ev) => {
              const days = Math.max(
                0,
                Math.ceil((new Date(ev.date).getTime() - (nowMs ?? 0)) / 86_400_000),
              );
              return (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#141414] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">{ev.title}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-neutral-400">
                      {ev.date} · {ev.type}
                    </p>
                  </div>
                  <span className="shrink-0 rounded bg-white/10 px-2 py-1 font-mono text-[10px] font-bold text-white">
                    D-{days}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="border-b border-white/10 pb-6">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
              {isId ? "Terbaru & Populer" : "New & Hot"}
            </h1>
            <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
              {isId
                ? `${filtered.length} episode dari ${series.length} serial.`
                : `${filtered.length} episodes across ${series.length} series.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <select
              value={selectedMember}
              onChange={(e) => {
                setSelectedMember(e.target.value);
                setLimit(48);
              }}
              aria-label={isId ? "Filter member" : "Filter by member"}
              className="rounded border border-white/15 bg-[#1b1b1b] px-3 py-2 text-xs font-medium text-neutral-200 focus:border-white focus:outline-none"
            >
              {MEMBER_FILTERS.map((member) => (
                <option key={member} value={member}>
                  {member === "All Members" && isId ? "Semua Member" : member}
                </option>
              ))}
            </select>

            <select
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              aria-label={isId ? "Urutkan episode" : "Sort episodes"}
              className="rounded border border-white/15 bg-[#1b1b1b] px-3 py-2 text-xs font-medium text-neutral-200 focus:border-white focus:outline-none"
            >
              <option value="catalog">{isId ? "Urutan Serial" : "Series Order"}</option>
              <option value="duration-desc">{isId ? "Terpanjang" : "Longest First"}</option>
              <option value="duration-asc">{isId ? "Terpendek" : "Shortest First"}</option>
            </select>
          </div>
        </div>

        {/* Series Filter Tabs (scrollable single row on mobile) */}
        <div className="mt-4 flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:mt-5 sm:flex-wrap [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => {
              setSelectedSeries("all");
              setLimit(48);
            }}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
              selectedSeries === "all"
                ? "bg-white text-black"
                : "border border-white/15 bg-[#222222] text-neutral-300 hover:border-white/35 hover:text-white"
            }`}
          >
            {isId ? "Semua" : "All"} ({episodes.length})
          </button>
          {series.map((s) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => {
                setSelectedSeries(s.slug);
                setLimit(48);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                selectedSeries === s.slug
                  ? "bg-white text-black"
                  : "border border-white/15 bg-[#222222] text-neutral-300 hover:border-white/35 hover:text-white"
              }`}
            >
              {s.title} ({s.episodes.length})
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-base font-medium text-neutral-200">
            {isId ? "Episode tidak ditemukan." : "No episodes found."}
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedSeries("all");
              setSelectedMember("All Members");
            }}
            className="mt-4 rounded bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-neutral-200"
          >
            {isId ? "Reset Filter" : "Reset Filters"}
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((ep) => {
              const epProgress = getProgressForVideo(ep.videoId);
              const pct =
                epProgress && epProgress.durationSeconds > 0
                  ? Math.min(
                      100,
                      Math.max(
                        3,
                        Math.round(
                          (epProgress.currentTime / epProgress.durationSeconds) *
                            100,
                        ),
                      ),
                    )
                  : 0;
              const saved = isInMyList("episode", ep.videoId);
              const dateStr = formatReleaseDate(ep.publishedAt);

              return (
                <article
                  key={ep.videoId}
                  className="group flex flex-col overflow-hidden rounded border border-white/10 bg-[#1a1a1a] transition hover:border-white/25 hover:bg-[#222222]"
                >
                  <Link
                    href={`/watch/player/${ep.videoId}`}
                    className="relative aspect-video w-full overflow-hidden bg-black"
                  >
                    <img
                      src={ep.thumbnailFallback}
                      alt={ep.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <div className="absolute right-2 bottom-2 left-2 flex items-center justify-between text-[11px] font-medium">
                      <span className="rounded-sm bg-black/75 px-1.5 py-0.5 text-neutral-100">
                        {ep.episodeNumber !== undefined
                          ? `EP.${ep.episodeNumber}`
                          : (ep.collection ?? ep.seriesTitle)}
                      </span>
                      <span className="rounded-sm bg-black/75 px-1.5 py-0.5 text-neutral-200 tabular-nums">
                        {ep.duration}
                      </span>
                    </div>
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-black shadow-lg">
                        <Play className="ml-0.5 h-4 w-4 fill-black" />
                      </span>
                    </span>
                    {pct > 0 && (
                      <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                        <span
                          className="block h-full bg-[#e50914]"
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                    )}
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <div>
                      <p className="text-[11px] font-medium text-neutral-400">
                        {ep.seriesTitle}
                        {dateStr ? ` · ${dateStr}` : ""}
                        {epProgress
                          ? ` · ${formatRemainingTime(epProgress.currentTime, epProgress.durationSeconds)}`
                          : ""}
                      </p>
                      <Link
                        href={`/watch/player/${ep.videoId}`}
                        className="mt-1 line-clamp-2 text-sm font-medium text-white hover:underline"
                      >
                        {ep.title}
                      </Link>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <Link
                          href={`/watch/player/${ep.videoId}`}
                          className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-xs font-semibold text-black hover:bg-neutral-200"
                        >
                          <Play className="h-3 w-3 fill-black" />
                          {epProgress ? (isId ? "Lanjut" : "Resume") : isId ? "Putar" : "Play"}
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleMyList("episode", ep.videoId)}
                          className="inline-flex items-center gap-1 rounded border border-white/15 px-2 py-1 text-xs text-neutral-300 transition hover:border-white/40 hover:text-white"
                          aria-label={
                            saved ? "Remove from My List" : "Add to My List"
                          }
                        >
                          {saved ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Plus className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => openInfoModal(ep.seriesSlug, ep.videoId)}
                        className="rounded border border-white/15 p-1 text-neutral-300 transition hover:border-white/40 hover:text-white"
                        aria-label={`More info for ${ep.title}`}
                        title="Series Info"
                      >
                        <Info className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {visible.length < filtered.length && (
            <div className="mt-10 flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((n) => n + 48)}
                className="rounded border border-white/25 bg-white/5 px-6 py-2.5 text-sm font-medium text-white transition hover:border-white hover:bg-white/15"
              >
                {isId
                  ? `Muat Lebih Banyak (${filtered.length - visible.length} tersisa)`
                  : `Load More Episodes (${filtered.length - visible.length} remaining)`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
