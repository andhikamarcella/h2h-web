"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  BarChart3,
  Bookmark,
  Check,
  Copy,
  Info,
  Pencil,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Trash2,
  Users,
} from "lucide-react";
import type {
  WatchEpisode,
  WatchSeries,
  WatchShort,
} from "@/lib/watch/catalog";
import { CARRD_EXTRA_SERIES, type CarrdExtraSeries } from "@/lib/watch/carrd-collections";
import { useAppState } from "@/components/providers/AppStateProvider";
import { NetflixGridSkeleton } from "./NetflixSkeletons";
import { HeartflixWrapped } from "./HeartflixWrapped";
import { NetflixRateButton, RatingScoreBadge } from "./NetflixRateButton";
import { useRatings } from "./RatingsContext";
import { useWatch } from "./WatchContext";
import {
  formatLastWatchedRelative,
  formatRemainingTime,
  formatSecondsClock,
} from "./watch-helpers";

type ListTab = "mylist" | "continue" | "moments" | "history" | "wrapped";
type SortOrder = "recent" | "az";

export function MyListClient() {
  const {
    myList,
    shorts,
    continueWatching,
    watchHistory,
    savedMoments,
    updateSavedMomentNote,
    removeSavedMoment,
    getSeries,
    getEpisode,
    toggleMyList,
    removeFromContinueWatching,
    removeFromWatchHistory,
    openInfoModal,
    getProgressForVideo,
    activeProfileId,
    setShowProfilePicker,
    setSettingsOpen,
    getProfileDisplay,
    settings,
    hydrated,
  } = useWatch();
  const { getSummary, getAggregatedSummary } = useRatings();
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  const [activeTab, setActiveTab] = useState<ListTab>("mylist");
  const [sortOrder, setSortOrder] = useState<SortOrder>("recent");
  const [editingMomentId, setEditingMomentId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState("");
  const [copiedMomentId, setCopiedMomentId] = useState<string | null>(null);

  const gridColsClass =
    settings.gridDensity === "compact"
      ? "grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6"
      : "grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5";

  const activeProfile = getProfileDisplay(activeProfileId);

  const carrdMap = useMemo(
    () => new Map(CARRD_EXTRA_SERIES.map((c) => [c.slug, c])),
    [],
  );

  const savedSeries = useMemo(() => {
    const list: { series: WatchSeries; addedAt: number }[] = [];
    for (const entry of myList) {
      if (entry.type === "series") {
        const found = getSeries(entry.id);
        if (found) list.push({ series: found, addedAt: entry.addedAt });
      }
    }
    return sortOrder === "az"
      ? list.sort((a, b) => a.series.title.localeCompare(b.series.title))
      : list.sort((a, b) => b.addedAt - a.addedAt);
  }, [myList, getSeries, sortOrder]);

  const savedCollections = useMemo(() => {
    const list: { col: CarrdExtraSeries; addedAt: number }[] = [];
    for (const entry of myList) {
      if (entry.type === "series" && !getSeries(entry.id)) {
        const found = carrdMap.get(entry.id);
        if (found) list.push({ col: found, addedAt: entry.addedAt });
      }
    }
    return sortOrder === "az"
      ? list.sort((a, b) => a.col.title.localeCompare(b.col.title))
      : list.sort((a, b) => b.addedAt - a.addedAt);
  }, [myList, getSeries, carrdMap, sortOrder]);

  const savedEpisodes = useMemo(() => {
    const list: { episode: WatchEpisode; addedAt: number }[] = [];
    for (const entry of myList) {
      if (entry.type === "episode") {
        const found = getEpisode(entry.id);
        if (found) list.push({ episode: found, addedAt: entry.addedAt });
      }
    }
    return sortOrder === "az"
      ? list.sort((a, b) => a.episode.title.localeCompare(b.episode.title))
      : list.sort((a, b) => b.addedAt - a.addedAt);
  }, [myList, getEpisode, sortOrder]);

  const savedShorts = useMemo(() => {
    const map = new Map(shorts.map((s) => [s.videoId, s]));
    const list: WatchShort[] = [];
    for (const entry of myList) {
      if (entry.type === "episode" && !getEpisode(entry.id)) {
        const found = map.get(entry.id);
        if (found) list.push(found);
      }
    }
    return list;
  }, [myList, shorts, getEpisode]);

  const continueItems = useMemo(() => {
    return continueWatching
      .map((entry) => ({ entry, episode: getEpisode(entry.videoId) }))
      .filter(
        (
          item,
        ): item is {
          entry: (typeof continueWatching)[number];
          episode: WatchEpisode;
        } => Boolean(item.episode),
      );
  }, [continueWatching, getEpisode]);

  const historyItems = useMemo(() => {
    return watchHistory
      .map((entry) => ({ entry, episode: getEpisode(entry.videoId) }))
      .filter(
        (
          item,
        ): item is {
          entry: (typeof watchHistory)[number];
          episode: WatchEpisode;
        } => Boolean(item.episode),
      );
  }, [watchHistory, getEpisode]);

  const totalMyListCount =
    savedSeries.length +
    savedCollections.length +
    savedEpisodes.length +
    savedShorts.length;

  return (
    <div className="mx-auto max-w-[1600px] px-4 pt-20 pb-24 sm:px-8 md:pt-24 lg:px-14">
      {/* Authentic Netflix "My List" Clean Header */}
      <div className="flex flex-col gap-4 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="heartflix-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {isId ? "Daftar Saya" : "My List"}
          </h1>
          <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
            {activeProfile.name} · {totalMyListCount} {isId ? "tersimpan" : "saved"} ·{" "}
            {continueItems.length} {isId ? "sedang ditonton" : "in progress"}
          </p>
        </div>

        {/* Right Netflix Controls: Sort, Profile Switch, Full Settings */}
        <div className="flex flex-wrap items-center gap-2">
          {activeTab === "mylist" && totalMyListCount > 1 && (
            <button
              type="button"
              onClick={() => setSortOrder((s) => (s === "recent" ? "az" : "recent"))}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-white/25 bg-[#1a1a1a] px-3 py-2 text-xs font-semibold text-neutral-200 transition hover:border-white hover:text-white"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              {sortOrder === "recent"
                ? isId
                  ? "Terbaru"
                  : "Recently Added"
                : "A–Z"}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowProfilePicker(true)}
            className="inline-flex cursor-pointer items-center gap-2 rounded-[4px] border border-white/25 bg-[#1a1a1a] px-3 py-1.5 text-xs font-semibold text-white transition hover:border-white"
          >
            <span className="h-5 w-5 overflow-hidden rounded-[3px] bg-gradient-to-br from-[#e50914] to-[#831010]">
              {activeProfile.avatarUrl ? (
                <img
                  src={activeProfile.avatarUrl}
                  alt={activeProfile.name}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-[8px] font-bold">
                  S2U
                </span>
              )}
            </span>
            <Users className="h-3.5 w-3.5 text-neutral-300" />
            <span>{isId ? "Profil" : "Profile"}</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-white px-3.5 py-2 text-xs font-bold text-black transition hover:bg-neutral-200"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {isId ? "Pengaturan" : "Settings"}
          </button>
        </div>
      </div>

      {/* Netflix Underline Tabs */}
      <div className="mb-7 flex gap-6 overflow-x-auto border-b border-white/10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {(
          [
            {
              id: "mylist",
              label: `${isId ? "Daftar Saya" : "My List"} (${totalMyListCount})`,
            },
            {
              id: "continue",
              label: `${isId ? "Lanjut Menonton" : "Continue Watching"} (${continueItems.length})`,
            },
            {
              id: "moments",
              label: `${isId ? "Momen Tersimpan" : "Saved Moments"} (${savedMoments.length})`,
            },
            {
              id: "history",
              label: `${isId ? "Riwayat" : "Watch History"} (${historyItems.length})`,
            },
            {
              id: "wrapped",
              label: isId ? "Statistik S2U" : "S2U Stats",
            },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative shrink-0 cursor-pointer pb-3 text-sm font-semibold whitespace-nowrap transition ${
                active ? "text-white" : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              {tab.id === "moments" && (
                <Bookmark className="mr-1.5 inline h-3.5 w-3.5 text-[#e50914]" />
              )}
              {tab.id === "wrapped" && (
                <BarChart3 className="mr-1.5 inline h-3.5 w-3.5 text-[#e50914]" />
              )}
              {tab.label}
              {active && (
                <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#e50914]" />
              )}
            </button>
          );
        })}
      </div>

      {!hydrated ? (
        <NetflixGridSkeleton embedded cards={8} />
      ) : (
        <div className="hf-fade-up">
          {/* TAB 1: PURE NETFLIX MY LIST GRID */}
          {activeTab === "mylist" && (
            <>
              {totalMyListCount === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 text-center">
                  <p className="text-xl font-bold text-white">
                    {isId ? "Daftar Saya masih kosong" : "Your list is empty"}
                  </p>
                  <p className="mt-2 max-w-md text-sm text-neutral-400">
                    {isId
                      ? "Tambahkan serial, episode, koleksi, atau collab Indonesia favoritmu dengan menekan tombol + Daftar Saya."
                      : "Add your favorite series, episodes, collections, or Indonesia collabs by tapping + My List."}
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <Link
                      href="/watch"
                      className="rounded-[4px] bg-white px-6 py-2.5 text-sm font-bold text-black transition hover:bg-neutral-200"
                    >
                      {isId ? "Jelajahi Heartflix" : "Explore Heartflix"}
                    </Link>
                    <Link
                      href="/watch/series"
                      className="rounded-[4px] border border-white/30 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      {isId ? "Lihat Semua Serial" : "Browse All Series"}
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-10">
                  {/* Saved Series + Saved Collections */}
                  {(savedSeries.length > 0 || savedCollections.length > 0) && (
                    <section>
                      <h2 className="mb-3.5 text-base font-bold text-neutral-200 sm:text-lg">
                        {isId ? "Serial & Koleksi" : "Series & Collections"}
                      </h2>
                      <div className={`grid ${gridColsClass}`}>
                        {savedSeries.map(({ series }) => {
                          const score = getAggregatedSummary(
                            `series:${series.slug}`,
                            series.episodes.map((e) => `video:${e.videoId}`),
                          );
                          return (
                            <article
                              key={series.slug}
                              className="hf-card-motion group flex flex-col overflow-hidden rounded-[4px] bg-[#181818]"
                            >
                              <Link
                                href={`/watch/series/${series.slug}`}
                                className="relative block aspect-video w-full overflow-hidden bg-black"
                              >
                                <img
                                  src={`https://i.ytimg.com/vi/${series.heroVideoId}/hqdefault.jpg`}
                                  alt={series.title}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full scale-[1.04] object-cover transition duration-300 group-hover:scale-[1.08]"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                                <span className="absolute right-2 bottom-2 rounded-[2px] bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
                                  {series.episodes.length} EP
                                </span>
                              </Link>
                              <div className="flex flex-1 flex-col justify-between p-3">
                                <div>
                                  <Link
                                    href={`/watch/series/${series.slug}`}
                                    className="line-clamp-1 text-sm font-bold text-white hover:underline"
                                  >
                                    {series.title}
                                  </Link>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-400">
                                    <span>{series.category}</span>
                                    <RatingScoreBadge summary={score} compact />
                                  </div>
                                </div>
                                <div className="mt-3 flex items-center gap-1.5">
                                  <Link
                                    href={`/watch/player/${series.episodes[0]?.videoId ?? series.heroVideoId}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:bg-neutral-200"
                                    title={isId ? "Putar" : "Play"}
                                    aria-label={`Play ${series.title}`}
                                  >
                                    <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => toggleMyList("series", series.slug)}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/10 text-white transition hover:border-white hover:bg-white/20"
                                    title={isId ? "Hapus dari Daftar Saya" : "Remove from My List"}
                                    aria-label={`Remove ${series.title}`}
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                  <NetflixRateButton
                                    targetKey={`series:${series.slug}`}
                                    variant="circle"
                                    align="left"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => openInfoModal(series.slug)}
                                    className="ml-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/30 text-neutral-300 transition hover:border-white hover:text-white"
                                    title={isId ? "Info Serial" : "Series Info"}
                                    aria-label={`Info ${series.title}`}
                                  >
                                    <Info className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </article>
                          );
                        })}

                        {savedCollections.map(({ col }) => {
                          const score = getAggregatedSummary(
                            `collection:${col.slug}`,
                            col.episodes.map(
                              (e) => `video:${e.youtubeId || `${col.slug}-${e.number}`}`,
                            ),
                          );
                          return (
                            <article
                              key={col.slug}
                              className="hf-card-motion group flex flex-col overflow-hidden rounded-[4px] bg-[#181818]"
                            >
                              <Link
                                href={`/watch/collection/${col.slug}`}
                                className="relative block aspect-video w-full overflow-hidden bg-black"
                              >
                                <img
                                  src={col.poster}
                                  alt={col.title}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.06]"
                                />
                                <span className="absolute right-2 bottom-2 rounded-[2px] bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
                                  {col.episodes.length} EP
                                </span>
                              </Link>
                              <div className="flex flex-1 flex-col justify-between p-3">
                                <div>
                                  <Link
                                    href={`/watch/collection/${col.slug}`}
                                    className="line-clamp-1 text-sm font-bold text-white hover:underline"
                                  >
                                    {col.title}
                                  </Link>
                                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-400">
                                    <span>{col.year}</span>
                                    <RatingScoreBadge summary={score} compact />
                                  </div>
                                </div>
                                <div className="mt-3 flex items-center gap-1.5">
                                  <Link
                                    href={`/watch/collection/${col.slug}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:bg-neutral-200"
                                    title={isId ? "Buka Koleksi" : "Open Collection"}
                                  >
                                    <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => toggleMyList("series", col.slug)}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/10 text-white transition hover:border-white"
                                    title={isId ? "Hapus dari Daftar Saya" : "Remove from My List"}
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                  <NetflixRateButton
                                    targetKey={`collection:${col.slug}`}
                                    variant="circle"
                                    align="left"
                                  />
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Saved Episodes & Indonesia Collabs */}
                  {savedEpisodes.length > 0 && (
                    <section>
                      <h2 className="mb-3.5 text-base font-bold text-neutral-200 sm:text-lg">
                        {isId ? "Episode & Video Tersimpan" : "Saved Episodes & Videos"}
                      </h2>
                      <div className={`grid ${gridColsClass}`}>
                        {savedEpisodes.map(({ episode }) => {
                          const prog = getProgressForVideo(episode.videoId);
                          const pct =
                            prog && prog.durationSeconds > 0
                              ? Math.min(
                                  100,
                                  Math.round((prog.currentTime / prog.durationSeconds) * 100),
                                )
                              : 0;
                          return (
                            <article
                              key={episode.videoId}
                              className="hf-card-motion group flex flex-col overflow-hidden rounded-[4px] bg-[#181818]"
                            >
                              <Link
                                href={`/watch/player/${episode.videoId}`}
                                className="relative block aspect-video w-full overflow-hidden bg-black"
                              >
                                <img
                                  src={episode.thumbnailFallback}
                                  alt={episode.title}
                                  loading="lazy"
                                  decoding="async"
                                  className="h-full w-full scale-[1.04] object-cover transition duration-300 group-hover:scale-[1.08]"
                                />
                                {episode.duration && episode.duration !== "0:00" && (
                                  <span className="absolute right-2 bottom-2 rounded-[2px] bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200 tabular-nums">
                                    {episode.duration}
                                  </span>
                                )}
                                {pct > 0 && (
                                  <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
                                    <span
                                      className="block h-full bg-[#e50914]"
                                      style={{ width: `${pct}%` }}
                                    />
                                  </span>
                                )}
                              </Link>
                              <div className="flex flex-1 flex-col justify-between p-3">
                                <div>
                                  <p className="truncate text-[10px] font-semibold text-neutral-400">
                                    {episode.seriesTitle}
                                  </p>
                                  <Link
                                    href={`/watch/player/${episode.videoId}`}
                                    className="mt-0.5 line-clamp-2 text-xs font-bold text-white hover:underline sm:text-sm"
                                  >
                                    {episode.title}
                                  </Link>
                                  <div className="mt-1">
                                    <RatingScoreBadge
                                      summary={getSummary(`video:${episode.videoId}`)}
                                      compact
                                    />
                                  </div>
                                </div>
                                <div className="mt-3 flex items-center gap-1.5">
                                  <Link
                                    href={`/watch/player/${episode.videoId}`}
                                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black transition hover:bg-neutral-200"
                                    title={isId ? "Putar" : "Play"}
                                  >
                                    <Play className="ml-0.5 h-3.5 w-3.5 fill-black" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => toggleMyList("episode", episode.videoId)}
                                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/10 text-white transition hover:border-white"
                                    title={isId ? "Hapus dari Daftar Saya" : "Remove"}
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                  </button>
                                  <NetflixRateButton
                                    targetKey={`video:${episode.videoId}`}
                                    variant="circle"
                                    align="left"
                                  />
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  )}

                  {/* Saved Shorts */}
                  {savedShorts.length > 0 && (
                    <section>
                      <h2 className="mb-3.5 text-base font-bold text-neutral-200 sm:text-lg">
                        Shorts ({savedShorts.length})
                      </h2>
                      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
                        {savedShorts.map((sh) => (
                          <article
                            key={sh.videoId}
                            className="hf-card-motion group relative overflow-hidden rounded-[4px] bg-[#181818]"
                          >
                            <Link
                              href={`/watch/shorts?v=${sh.videoId}`}
                              className="relative block aspect-[9/16] w-full overflow-hidden bg-black"
                            >
                              <img
                                src={`https://i.ytimg.com/vi/${sh.videoId}/hqdefault.jpg`}
                                alt={sh.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-transparent" />
                              <p className="absolute right-2 bottom-2 left-2 line-clamp-2 text-xs font-semibold text-white">
                                {sh.title}
                              </p>
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleMyList("episode", sh.videoId)}
                              aria-label="Remove short"
                              className="absolute top-2 right-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white hover:bg-[#e50914]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </article>
                        ))}
                      </div>
                    </section>
                  )}
                </div>
              )}
            </>
          )}

          {/* TAB 2: CONTINUE WATCHING */}
          {activeTab === "continue" && (
            <>
              {continueItems.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="text-lg font-bold text-white">
                    {isId ? "Belum ada tontonan yang dijeda" : "Nothing in progress"}
                  </p>
                  <p className="mt-1 text-sm text-neutral-400">
                    {isId
                      ? "Video yang kamu tonton sebagian akan otomatis muncul di sini."
                      : "Videos you pause midway automatically appear here."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {continueItems.map(({ entry, episode }) => {
                    const pct =
                      entry.durationSeconds > 0
                        ? Math.min(
                            100,
                            Math.max(
                              3,
                              Math.round((entry.currentTime / entry.durationSeconds) * 100),
                            ),
                          )
                        : 0;
                    return (
                      <article
                        key={episode.videoId}
                        className="hf-card-motion group flex flex-col overflow-hidden rounded-[4px] bg-[#181818]"
                      >
                        <Link
                          href={`/watch/player/${episode.videoId}`}
                          className="relative block aspect-video w-full overflow-hidden bg-black"
                        >
                          <img
                            src={episode.thumbnailFallback}
                            alt={episode.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full scale-[1.04] object-cover"
                          />
                          <span className="absolute right-2 bottom-2 rounded-[2px] bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200 tabular-nums">
                            {formatSecondsClock(entry.currentTime)} / {episode.duration}
                          </span>
                          <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/25">
                            <span
                              className="block h-full bg-[#e50914]"
                              style={{ width: `${pct}%` }}
                            />
                          </span>
                        </Link>
                        <div className="flex flex-1 flex-col justify-between p-3">
                          <div>
                            <p className="truncate text-[10px] text-neutral-400">
                              {episode.seriesTitle} · {formatLastWatchedRelative(entry.updatedAt)}
                            </p>
                            <Link
                              href={`/watch/player/${episode.videoId}`}
                              className="mt-0.5 line-clamp-2 text-xs font-bold text-white hover:underline sm:text-sm"
                            >
                              {episode.title}
                            </Link>
                            <p className="mt-1 text-[11px] text-neutral-300">
                              {formatRemainingTime(entry.currentTime, entry.durationSeconds)}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center gap-1.5">
                            <Link
                              href={`/watch/player/${episode.videoId}`}
                              className="inline-flex items-center gap-1 rounded-[4px] bg-white px-3 py-1.5 text-xs font-bold text-black hover:bg-neutral-200"
                            >
                              <Play className="h-3 w-3 fill-black" />
                              {isId ? "Lanjut" : "Resume"}
                            </Link>
                            <NetflixRateButton
                              targetKey={`video:${episode.videoId}`}
                              variant="circle"
                              sizeClassName="h-7 w-7"
                              align="left"
                            />
                            <button
                              type="button"
                              onClick={() => removeFromContinueWatching(episode.videoId)}
                              className="ml-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/20 text-neutral-400 hover:border-white hover:text-white"
                              title={isId ? "Hapus dari Lanjut Menonton" : "Remove"}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {/* TAB 3: SAVED MOMENTS (Clean Mobile-First Netflix Clip Bookmarks) */}
          {activeTab === "moments" && (
            <>
              {savedMoments.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-[#e50914]">
                    <Bookmark className="h-5 w-5" />
                  </div>
                  <p className="text-lg font-bold text-white">
                    {isId ? "Belum ada momen tersimpan" : "No saved moments yet"}
                  </p>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-neutral-400 sm:text-sm">
                    {isId
                      ? "Saat menonton episode, tekan ikon Bookmark di player untuk menyimpan detik adegan favoritmu di sini."
                      : "While watching any episode, tap the Bookmark icon in the player to save your favorite timestamp here."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-neutral-400">
                      {isId
                        ? "Ketuk momen untuk langsung lompat ke detik adegannya."
                        : "Tap any moment to jump straight to that timestamp."}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {savedMoments.map((m) => {
                      const isEditing = editingMomentId === m.id;
                      const timeLabel = formatSecondsClock(m.seconds);
                      return (
                        <article
                          key={m.id}
                          className="hf-card-motion flex flex-col overflow-hidden rounded-[6px] border border-white/10 bg-[#181818]"
                        >
                          {/* Top row: crisp thumbnail + title & timestamp (clean on mobile!) */}
                          <div className="flex gap-3 p-3">
                            <Link
                              href={`/watch/player/${m.videoId}?t=${m.seconds}`}
                              className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-[4px] bg-black sm:w-36"
                            >
                              <img
                                src={`https://i.ytimg.com/vi/${m.videoId}/hqdefault.jpg`}
                                alt={m.title}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full scale-[1.04] object-cover"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                              <span className="absolute bottom-1.5 left-1.5 rounded-[3px] bg-[#e50914] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums shadow">
                                {timeLabel}
                              </span>
                            </Link>

                            <div className="flex min-w-0 flex-1 flex-col justify-between">
                              <div>
                                <Link
                                  href={`/watch/player/${m.videoId}?t=${m.seconds}`}
                                  className="line-clamp-2 text-[13px] leading-snug font-bold text-white hover:underline sm:text-sm"
                                >
                                  {m.title}
                                </Link>
                                {m.note && !isEditing && (
                                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-neutral-300">
                                    “{m.note}”
                                  </p>
                                )}
                              </div>
                              <p className="mt-1.5 text-[10px] font-medium text-neutral-500">
                                {isId ? `Detik ${timeLabel}` : `Timestamp ${timeLabel}`}
                              </p>
                            </div>
                          </div>

                          {/* Optional clean inline note editor (opens only when user taps Edit) */}
                          {isEditing && (
                            <div className="border-t border-white/10 bg-[#141414] px-3 py-2.5">
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={draftNote}
                                  onChange={(e) => setDraftNote(e.target.value)}
                                  maxLength={80}
                                  autoFocus
                                  placeholder={
                                    isId
                                      ? "Tulis catatan momen (mis. Carmen ketawa ngakak)..."
                                      : "Write a moment note..."
                                  }
                                  className="min-w-0 flex-1 rounded-[4px] border border-white/25 bg-[#1c1c1c] px-2.5 py-1.5 text-xs text-white placeholder:text-neutral-500 outline-none focus:border-white"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    updateSavedMomentNote(m.id, draftNote.trim());
                                    setEditingMomentId(null);
                                  }}
                                  className="shrink-0 cursor-pointer rounded-[4px] bg-white px-3 py-1.5 text-xs font-bold text-black hover:bg-neutral-200"
                                >
                                  {isId ? "Simpan" : "Save"}
                                </button>
                              </div>
                            </div>
                          )}

                          {/* Clean Touch-Friendly Bottom Action Strip */}
                          <div className="flex items-center justify-between gap-2 border-t border-white/10 bg-[#161616] px-3 py-2">
                            <Link
                              href={`/watch/player/${m.videoId}?t=${m.seconds}`}
                              className="inline-flex items-center gap-1.5 rounded-[4px] bg-white px-3 py-1.5 text-xs font-bold text-black transition hover:bg-neutral-200 active:scale-95"
                            >
                              <Play className="h-3 w-3 fill-black" />
                              {isId ? `Putar ${timeLabel}` : `Play ${timeLabel}`}
                            </Link>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  if (isEditing) {
                                    setEditingMomentId(null);
                                  } else {
                                    setDraftNote(m.note ?? "");
                                    setEditingMomentId(m.id);
                                  }
                                }}
                                className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-[4px] border px-2.5 text-[11px] font-semibold transition ${
                                  isEditing
                                    ? "border-white bg-white/15 text-white"
                                    : "border-white/15 text-neutral-300 hover:border-white/40 hover:text-white"
                                }`}
                                aria-label={isId ? "Edit catatan" : "Edit note"}
                              >
                                <Pencil className="h-3 w-3" />
                                <span>{isId ? "Catatan" : "Note"}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const url = `${window.location.origin}/watch/player/${m.videoId}?t=${m.seconds}`;
                                  void navigator.clipboard?.writeText(url);
                                  setCopiedMomentId(m.id);
                                  window.setTimeout(() => setCopiedMomentId(null), 1500);
                                }}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-white/15 text-neutral-300 transition hover:border-white/40 hover:text-white"
                                title={isId ? "Salin link detik ini" : "Copy timestamp link"}
                                aria-label="Copy timestamp link"
                              >
                                {copiedMomentId === m.id ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => removeSavedMoment(m.id)}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[4px] border border-white/15 text-neutral-400 transition hover:border-red-500/60 hover:bg-red-500/15 hover:text-red-300"
                                title={isId ? "Hapus momen" : "Remove moment"}
                                aria-label="Delete saved moment"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 4: WATCH HISTORY */}
          {activeTab === "history" && (
            <>
              {historyItems.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="text-lg font-bold text-white">
                    {isId ? "Belum ada riwayat tontonan" : "No watch history yet"}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {historyItems.map(({ entry, episode }) => (
                    <article
                      key={episode.videoId}
                      className="hf-card-motion group flex flex-col overflow-hidden rounded-[4px] bg-[#181818]"
                    >
                      <Link
                        href={`/watch/player/${episode.videoId}`}
                        className="relative block aspect-video w-full overflow-hidden bg-black"
                      >
                        <img
                          src={episode.thumbnailFallback}
                          alt={episode.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full scale-[1.04] object-cover"
                        />
                        <span className="absolute right-2 bottom-2 rounded-[2px] bg-emerald-500/90 px-1.5 py-0.5 text-[10px] font-bold text-black">
                          ✓ {isId ? "Selesai" : "Watched"}
                        </span>
                      </Link>
                      <div className="flex flex-1 flex-col justify-between p-3">
                        <div>
                          <p className="truncate text-[10px] text-neutral-400">
                            {episode.seriesTitle} · {formatLastWatchedRelative(entry.completedAt)}
                          </p>
                          <Link
                            href={`/watch/player/${episode.videoId}`}
                            className="mt-0.5 line-clamp-2 text-xs font-bold text-white hover:underline sm:text-sm"
                          >
                            {episode.title}
                          </Link>
                        </div>
                        <div className="mt-3 flex items-center gap-1.5">
                          <Link
                            href={`/watch/player/${episode.videoId}`}
                            className="inline-flex items-center gap-1 rounded-[4px] bg-white/15 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-white hover:text-black"
                          >
                            <RotateCcw className="h-3 w-3" />
                            {isId ? "Tonton Lagi" : "Rewatch"}
                          </Link>
                          <NetflixRateButton
                            targetKey={`video:${episode.videoId}`}
                            variant="circle"
                            sizeClassName="h-7 w-7"
                            align="left"
                          />
                          <button
                            type="button"
                            onClick={() => removeFromWatchHistory(episode.videoId)}
                            className="ml-auto flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/20 text-neutral-400 hover:border-white hover:text-white"
                            title={isId ? "Hapus riwayat" : "Remove"}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* TAB 4: S2U WRAPPED STATS */}
          {activeTab === "wrapped" && <HeartflixWrapped />}
        </div>
      )}
    </div>
  );
}
