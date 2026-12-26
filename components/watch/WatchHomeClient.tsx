"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, EyeOff, Flame, History, Play, Share2, Shuffle, Subtitles, Users } from "lucide-react";
import {
  FEATURED_SPOTLIGHT_VIDEO_IDS,
  type WatchEpisode,
} from "@/lib/watch/catalog";
import { HEARTFLIX_ERA_FILTERS } from "@/lib/watch/curated-shelves";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";
import { useAppState } from "@/components/providers/AppStateProvider";
import { FeaturedHero } from "./FeaturedHero";
import { ContentRail, type RailItem } from "./ContentRail";
import { CuratedShelvesSection } from "./CuratedShelvesSection";
import {
  HeartsflixArtworkShelves,
  HeartsflixEraRow,
} from "./HeartsflixArtworkShelves";
import { AiMoodPicker } from "./AiMoodPicker";
import { SeriesRankRail } from "./SeriesRankRail";
import { ShortsRail } from "./ShortsRail";
import { CastRail } from "./CastRail";
import { NetflixRailSkeleton } from "./NetflixSkeletons";
import { useWatch } from "./WatchContext";

/** Episode 1 & flagship series openers across all collections */
const EPISODE_ONE_STARTER_IDS = [
  "pw83vg3mW-4",
  "E9aYK1-8m04",
  "R6Wz7CSLxTc",
  "iHNHdNlSWxA",
  "F-qx8VX25Wk",
  "E4eggaqtjr8",
  "XKo65ZqapTU",
  "Ay7nG31ayEM",
  "O130JxSAJcE",
  "uyHkwnkTVwU",
];

/** Curated starter episodes for "New to S2U? Start Here" */
const NEW_TO_S2U_IDS = [
  "Ay7nG31ayEM",
  "VWUfiEFptYY",
  "q-uF3WtQWow",
  "R6Wz7CSLxTc",
  "iHNHdNlSWxA",
  "E4eggaqtjr8",
];

/** Curated Mood Playlists (Binge Mode) */
const MOOD_PLAYLISTS = [
  {
    id: "mode-ngakak",
    titleId: "Mode Ngakak",
    titleEn: "Chaos & Laughs",
    subtitleId: "Game seru, lomba & variety kocak",
    subtitleEn: "Games, races & chaotic variety",
    gradient: "from-rose-900/80 via-[#1f1f1f] to-[#141414]",
    firstVideoId: "J3jGBOMU7oU",
    countLabelId: "Maraton Variety",
    countLabelEn: "Variety Binge",
  },
  {
    id: "chill-vlogs",
    titleId: "Teman Makan & Chill",
    titleEn: "Chill & Mukbang",
    subtitleId: "Vlog Bali, Kyoto, Jeju & mukbang",
    subtitleEn: "Bali, Kyoto, Jeju & mukbang vlogs",
    gradient: "from-sky-900/80 via-[#1f1f1f] to-[#141414]",
    firstVideoId: "gQnB2BABrqI",
    countLabelId: "Vlog Liburan",
    countLabelEn: "Holiday Vlogs",
  },
  {
    id: "stage-marathon",
    titleId: "Maraton Panggung & MV",
    titleEn: "Full Stage Marathon",
    subtitleId: "MAMA, MMA, MV & dance practice",
    subtitleEn: "MAMA, MMA, MVs & dance practices",
    gradient: "from-amber-900/75 via-[#1f1f1f] to-[#141414]",
    firstVideoId: "9KPXhIiRn2U",
    countLabelId: "Penampilan 4K",
    countLabelEn: "4K Performances",
  },
];

const MEMBER_FILTER_OPTIONS = [
  "JIWOO",
  "CARMEN",
  "YUHA",
  "STELLA",
  "JUUN",
  "A-NA",
  "IAN",
  "YE-ON",
];

const MEMBER_ACCENTS: Record<string, string> = {
  jiwoo: "#FF85B3",
  carmen: "#38BDF8",
  yuha: "#A78BFA",
  stella: "#F59E0B",
  juun: "#34D399",
  "a-na": "#EAB308",
  ian: "#60A5FA",
  "ye-on": "#FB7185",
};

function shuffleStrings(input: string[]): string[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function matchesEra(ep: WatchEpisode, era: string): boolean {
  if (era === "All") return true;
  const hay = `${ep.title} ${ep.collection ?? ""} ${ep.description ?? ""}`.toLowerCase();
  return hay.includes(era.toLowerCase());
}

function hasIndonesianCue(ep: WatchEpisode): boolean {
  const hay = `${ep.title} ${ep.description ?? ""} ${ep.seriesTitle}`.toLowerCase();
  return (
    hay.includes("jakarta") ||
    hay.includes("bali") ||
    hay.includes("indonesia") ||
    hay.includes("enak") ||
    hay.includes("satu hari") ||
    hay.includes("nungguin") ||
    ep.seriesSlug === "solo-unit-vlogs"
  );
}

export function WatchHomeClient() {
  const router = useRouter();
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const {
    series,
    episodes,
    recentlyAddedIds,
    catalogSyncedAt,
    getEpisode,
    getSeries,
    continueWatching,
    removeFromContinueWatching,
    watchHistory,
    removeFromWatchHistory,
    getProgressForVideo,
    myList,
    activeProfileId,
    getProfileDisplay,
    reactionsByVideo,
    hydrated,
  } = useWatch();

  const [eraFilter, setEraFilter] = useState<string>("All");
  const [shortOnly, setShortOnly] = useState(false);
  const [subIdOnly, setSubIdOnly] = useState(false);
  const [unwatchedOnly, setUnwatchedOnly] = useState(false);
  const [timelineMode, setTimelineMode] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [showMemberBar, setShowMemberBar] = useState(false);

  const [starterOrderIds, setStarterOrderIds] = useState<string[]>(
    EPISODE_ONE_STARTER_IDS,
  );
  const [seriesSlugsOrder, setSeriesSlugsOrder] = useState<string[]>(() => [
    "two-three-h2h",
    "stages-specials",
    "s2cret-diary",
    "crunchy-hearts",
    "bh2nd",
    "solo-unit-vlogs",
    "hearts-chase",
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const randomPool = shuffleStrings(episodes.map((e) => e.videoId)).slice(0, 3);
      const combinedPool = Array.from(
        new Set([
          ...recentlyAddedIds.slice(0, 3),
          ...EPISODE_ONE_STARTER_IDS,
          ...randomPool,
        ]),
      );
      setStarterOrderIds(shuffleStrings(combinedPool).slice(0, 12));
      setSeriesSlugsOrder(shuffleStrings(series.map((s) => s.slug)));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [series, episodes, recentlyAddedIds, catalogSyncedAt]);

  const activeProfile = getProfileDisplay(activeProfileId);
  const activeAccent = MEMBER_ACCENTS[activeProfileId] ?? "#e50914";

  const toggleMemberFilter = (name: string) => {
    setSelectedMembers((prev) =>
      prev.includes(name) ? prev.filter((m) => m !== name) : [...prev, name],
    );
  };

  const filterEpisodes = useMemo(() => {
    return (list: RailItem[]) =>
      list.filter(({ episode }) => {
        if (shortOnly && episode.durationSeconds > 15 * 60) return false;
        if (!matchesEra(episode, eraFilter)) return false;
        if (subIdOnly && !hasIndonesianCue(episode)) return false;
        if (selectedMembers.length > 0) {
          const hay = `${episode.title} ${(episode.members ?? []).join(" ")}`.toUpperCase();
          const hasAll = selectedMembers.every((m) => hay.includes(m));
          if (!hasAll) return false;
        }
        return true;
      });
  }, [eraFilter, shortOnly, subIdOnly, selectedMembers]);

  const orderedSeries = useMemo(() => {
    const map = new Map(series.map((s) => [s.slug, s]));
    const resolved = seriesSlugsOrder
      .map((slug) => map.get(slug as (typeof series)[number]["slug"]))
      .filter((s): s is (typeof series)[number] => Boolean(s));
    return resolved.length === series.length ? resolved : series;
  }, [series, seriesSlugsOrder]);

  const timelineItems = useMemo<RailItem[]>(() => {
    if (!timelineMode) return [];
    const withDates = [...episodes].sort((a, b) => {
      if (a.publishedAt && b.publishedAt) return a.publishedAt.localeCompare(b.publishedAt);
      if (a.publishedAt) return -1;
      if (b.publishedAt) return 1;
      return (a.episodeNumber ?? 999) - (b.episodeNumber ?? 999);
    });
    return filterEpisodes(
      withDates.slice(0, 36).map((episode) => ({
        episode,
        progress: getProgressForVideo(episode.videoId),
      })),
    );
  }, [timelineMode, episodes, filterEpisodes, getProgressForVideo]);

  const topPicksForProfile = useMemo<RailItem[]>(() => {
    if (!hydrated || activeProfileId === "s2u") return [];
    const targetUpper = activeProfileId.toUpperCase();
    const matched = episodes.filter((ep) => {
      const inMembers = (ep.members ?? []).some(
        (m) => m.toUpperCase() === targetUpper,
      );
      const inTitle = ep.title.toLowerCase().includes(activeProfileId.toLowerCase());
      return inMembers || inTitle;
    });
    return filterEpisodes(
      matched.slice(0, 14).map((episode) => ({
        episode,
        progress: getProgressForVideo(episode.videoId),
      })),
    );
  }, [hydrated, activeProfileId, episodes, filterEpisodes, getProgressForVideo]);

  const newToS2UItems = useMemo<RailItem[]>(() => {
    const items: RailItem[] = [];
    for (const id of NEW_TO_S2U_IDS) {
      const ep = getEpisode(id);
      if (ep) {
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return filterEpisodes(items);
  }, [getEpisode, getProgressForVideo, filterEpisodes]);

  const awardFestivalItems = useMemo<RailItem[]>(() => {
    const stageSeries = getSeries("stages-specials");
    if (!stageSeries) return [];
    const re = /mama|mma|가요|gayo|inkigayo|musiccore|show!|showcase|fancam|직캠|풀캠|live/i;
    return filterEpisodes(
      stageSeries.episodes
        .filter((ep) => re.test(ep.title))
        .slice(0, 16)
        .map((episode) => ({
          episode,
          progress: getProgressForVideo(episode.videoId),
        })),
    );
  }, [getSeries, filterEpisodes, getProgressForVideo]);

  const performanceVaultItems = useMemo<RailItem[]>(() => {
    const stageSeries = getSeries("stages-specials");
    if (!stageSeries) return [];
    const re = /mv|dance practice|performance|remix|cheering guide|visualizer/i;
    return filterEpisodes(
      stageSeries.episodes
        .filter((ep) => re.test(ep.title))
        .slice(0, 18)
        .map((episode) => ({
          episode,
          progress: getProgressForVideo(episode.videoId),
        })),
    );
  }, [getSeries, filterEpisodes, getProgressForVideo]);

  const reactionScore = (videoId: string) => {
    const r = reactionsByVideo[videoId];
    return r ? r.heart + r.laugh + r.fire : 0;
  };

  const starterItems = useMemo<RailItem[]>(() => {
    const items: RailItem[] = [];
    for (const id of starterOrderIds) {
      const ep = getEpisode(id);
      if (ep) {
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return filterEpisodes(items).sort(
      (a, b) => reactionScore(b.episode.videoId) - reactionScore(a.episode.videoId),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [starterOrderIds, getEpisode, getProgressForVideo, filterEpisodes, reactionsByVideo]);

  const continueWatchingItems = useMemo<RailItem[]>(() => {
    if (!hydrated) return [];
    const list: RailItem[] = [];
    for (const entry of continueWatching) {
      const ep = getEpisode(entry.videoId);
      if (ep) {
        list.push({ episode: ep, progress: entry });
      }
    }
    return filterEpisodes(list);
  }, [hydrated, continueWatching, getEpisode, filterEpisodes]);

  const watchAgainItems = useMemo<RailItem[]>(() => {
    if (!hydrated) return [];
    const items: RailItem[] = [];
    for (const entry of watchHistory) {
      const ep = getEpisode(entry.videoId);
      if (ep) {
        items.push({
          episode: ep,
          watchedAt: entry.completedAt,
          progress: getProgressForVideo(ep.videoId),
        });
      }
    }
    return filterEpisodes(items);
  }, [hydrated, watchHistory, getEpisode, getProgressForVideo, filterEpisodes]);

  const recentlyAddedItems = useMemo<RailItem[]>(() => {
    const items: RailItem[] = [];
    const seen = new Set<string>();
    for (const id of recentlyAddedIds.slice(0, 14)) {
      const ep = getEpisode(id);
      if (ep && !seen.has(ep.videoId)) {
        seen.add(ep.videoId);
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return filterEpisodes(items);
  }, [recentlyAddedIds, getEpisode, getProgressForVideo, filterEpisodes]);

  const featuredEpisodeItems = useMemo<RailItem[]>(() => {
    const items: RailItem[] = [];
    for (const id of FEATURED_SPOTLIGHT_VIDEO_IDS) {
      const ep = getEpisode(id);
      if (ep) {
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return filterEpisodes(items);
  }, [getEpisode, getProgressForVideo, filterEpisodes]);

  const myListItems = useMemo<RailItem[]>(() => {
    if (!hydrated || myList.length === 0) return [];
    const seenIds = new Set<string>();
    const items: RailItem[] = [];

    for (const item of myList) {
      let ep: WatchEpisode | undefined;
      if (item.type === "episode") {
        ep = getEpisode(item.id);
      } else {
        const s = getSeries(item.id);
        ep = s ? (getEpisode(s.heroVideoId) ?? s.episodes[0]) : undefined;
      }
      if (ep && !seenIds.has(ep.videoId)) {
        seenIds.add(ep.videoId);
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return filterEpisodes(items);
  }, [hydrated, myList, getEpisode, getSeries, getProgressForVideo, filterEpisodes]);

  const handleSurpriseMe = () => {
    const watchedSet = new Set(watchHistory.map((h) => h.videoId));
    const pool = episodes.filter((ep) => {
      if (unwatchedOnly && watchedSet.has(ep.videoId)) return false;
      if (shortOnly && ep.durationSeconds > 15 * 60) return false;
      if (!matchesEra(ep, eraFilter)) return false;
      if (subIdOnly && !hasIndonesianCue(ep)) return false;
      if (selectedMembers.length > 0) {
        const hay = `${ep.title} ${(ep.members ?? []).join(" ")}`.toUpperCase();
        return selectedMembers.every((m) => hay.includes(m));
      }
      return true;
    });
    const list = pool.length > 0 ? pool : episodes;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) {
      router.push(`/watch/player/${pick.videoId}`);
    }
  };

  const hasActiveFilters =
    eraFilter !== "All" || shortOnly || subIdOnly || selectedMembers.length > 0;

  return (
    <div
      className="min-h-screen bg-[#141414]"
      style={{ ["--hf-member-accent" as string]: activeAccent }}
    >
      <FeaturedHero />

      <div className="hf-tv-rails-wrap relative z-20 mt-3 space-y-4 pb-10 md:-mt-16 md:space-y-5 lg:-mt-20 [@media(max-height:500px)]:mt-3">
        {/* Quick Filter Bar: Era, Duration, Sub ID, Members (duo/unit), Timeline, Surprise Me! */}
        <div className="mx-auto max-w-[1600px] space-y-2.5 px-4 sm:px-8 lg:px-14">
          <div className="flex flex-col gap-2 2xl:flex-row 2xl:items-center 2xl:justify-between">
            <div className="relative min-w-0 flex-1">
              <div className="flex items-center gap-1.5 overflow-x-auto pr-8 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {HEARTFLIX_ERA_FILTERS.map((era) => {
                  const active = eraFilter === era;
                  const label = era === "All" && isId ? "Semua" : era;
                  return (
                    <button
                      key={era}
                      type="button"
                      onClick={() => setEraFilter(era)}
                      className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                        active
                          ? "border-white bg-white text-black"
                          : "border-white/25 bg-black/55 text-neutral-200 hover:border-white/60"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setShortOnly((v) => !v)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                    shortOnly
                      ? "border-[#e50914] bg-[#e50914] text-white"
                      : "border-white/25 bg-black/55 text-neutral-200 hover:border-white/60"
                  }`}
                >
                  <Clock className="h-3 w-3" />
                  {isId ? "< 15 mnt" : "< 15 min"}
                </button>

                <button
                  type="button"
                  onClick={() => setSubIdOnly((v) => !v)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                    subIdOnly
                      ? "border-white bg-red-600 text-white"
                      : "border-white/25 bg-black/55 text-neutral-200 hover:border-white/60"
                  }`}
                >
                  <Subtitles className="h-3 w-3" />
                  Sub ID
                </button>

                <button
                  type="button"
                  onClick={() => setShowMemberBar((v) => !v)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                    showMemberBar || selectedMembers.length > 0
                      ? "border-white bg-white text-black"
                      : "border-white/25 bg-black/55 text-neutral-200 hover:border-white/60"
                  }`}
                >
                  <Users className="h-3 w-3" />
                  {isId ? "Member" : "Members"}
                  {selectedMembers.length > 0 ? ` (${selectedMembers.length})` : ""}
                </button>

                <button
                  type="button"
                  onClick={() => setTimelineMode((v) => !v)}
                  className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold whitespace-nowrap transition ${
                    timelineMode
                      ? "border-sky-400 bg-sky-500 text-white"
                      : "border-white/25 bg-black/55 text-neutral-200 hover:border-white/60"
                  }`}
                >
                  <History className="h-3 w-3" />
                  {isId ? "Kronologis" : "Timeline"}
                </button>
              </div>
              <div className="pointer-events-none absolute top-0 right-0 bottom-1 w-8 bg-gradient-to-l from-[#141414] to-transparent" />
            </div>

            <div className="flex shrink-0 items-center gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setEraFilter("All");
                    setShortOnly(false);
                    setSubIdOnly(false);
                    setSelectedMembers([]);
                  }}
                  className="shrink-0 cursor-pointer text-[11px] font-semibold text-neutral-400 hover:text-white"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setUnwatchedOnly((v) => !v)}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition ${
                  unwatchedOnly
                    ? "border-emerald-400 bg-emerald-500 text-black"
                    : "border-white/25 bg-black/55 text-neutral-200 hover:border-white/60"
                }`}
                title={isId ? "Acak khusus video yang belum ditonton" : "Smart Gacha: skip watched videos"}
              >
                <EyeOff className="h-3 w-3" />
                {isId ? "Belum Ditonton" : "Unwatched"}
              </button>
              <Link
                href="/watch/mix"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/25 bg-black/55 px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap text-neutral-200 transition hover:border-white hover:text-white"
              >
                <Share2 className="h-3 w-3" />
                Mix
              </Link>
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-[11px] font-bold whitespace-nowrap text-white transition hover:bg-[#e50914]"
              >
                <Shuffle className="h-3 w-3" />
                {isId ? "Acak!" : "Surprise Me!"}
              </button>
            </div>
          </div>

          {/* Multi-select Member Filter Strip (for Solo / Duo / Unit Moments) */}
          {showMemberBar && (
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-[#1a1a1a]/90 p-2.5">
              <span className="mr-1 text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                {isId ? "Filter duo/unit:" : "Filter duo/unit:"}
              </span>
              {MEMBER_FILTER_OPTIONS.map((name) => {
                const selected = selectedMembers.includes(name);
                const memberMeta = WATCH_CAST_MEMBERS.find(
                  (m) => m.name.toUpperCase() === name,
                );
                const accent = MEMBER_ACCENTS[name.toLowerCase()] ?? "#e50914";
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => toggleMemberFilter(name)}
                    style={selected ? { borderColor: accent, backgroundColor: `${accent}33` } : undefined}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                      selected
                        ? "text-white"
                        : "border-white/15 bg-black/50 text-neutral-300 hover:border-white/40"
                    }`}
                  >
                    {memberMeta?.emoji && <span>{memberMeta.emoji}</span>}
                    {name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Watch by Era Visual Cards (heartsflix.carrd.co Era artwork) */}
        <HeartsflixEraRow activeEra={eraFilter} onSelectEra={setEraFilter} />

        {/* AI Mood Picker ("Teman Nonton") with Gemini + instant local fallback */}
        <AiMoodPicker />

        {/* Curated Mood Playlists (Netflix-styled dark quick picks) */}
        <section className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-14">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-2.5">
            {MOOD_PLAYLISTS.map((pl) => (
              <Link
                key={pl.id}
                href={`/watch/player/${pl.firstVideoId}`}
                className="group flex items-center justify-between gap-3 rounded-[4px] border border-white/10 border-l-[3px] border-l-[#e50914] bg-[#181818] px-4 py-3 transition hover:border-white/25 hover:bg-[#232323]"
              >
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wider text-neutral-300 uppercase">
                    <Flame className="h-3 w-3 text-[#e50914]" />
                    {isId ? pl.countLabelId : pl.countLabelEn}
                  </span>
                  <h3 className="truncate text-sm font-bold text-white sm:text-base">
                    {isId ? pl.titleId : pl.titleEn}
                  </h3>
                  <p className="truncate text-[11px] text-neutral-300/80">
                    {isId ? pl.subtitleId : pl.subtitleEn}
                  </p>
                </div>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black transition group-hover:scale-105">
                  <Play className="ml-0.5 h-4 w-4 fill-black" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {!hydrated && <NetflixRailSkeleton titleWidth="w-40" />}

        {/* Timeline Mode (Chronological Debut -> Latest) */}
        {timelineMode && timelineItems.length > 0 && (
          <ContentRail
            title={isId ? "Kronologis: Debut → Terbaru" : "Timeline: Debut → Latest"}
            items={timelineItems}
            exploreHref="/watch/episodes"
          />
        )}

        {continueWatchingItems.length > 0 && (
          <ContentRail
            title={isId ? "Lanjut Menonton" : "Continue Watching"}
            items={continueWatchingItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromContinueWatching}
          />
        )}

        {topPicksForProfile.length > 0 && (
          <div
            className="border-l-4"
            style={{ borderColor: activeAccent }}
          >
            <ContentRail
              title={isId ? `Sorotan: ${activeProfile.name}` : `Spotlight: ${activeProfile.name}`}
              items={topPicksForProfile}
              exploreHref="/watch/series"
            />
          </div>
        )}

        {newToS2UItems.length > 0 && (
          <ContentRail
            title={isId ? "Baru Jadi S2U? Mulai di Sini" : "New to S2U? Start Here"}
            items={newToS2UItems}
            exploreHref="/watch/series/hearts-chase"
          />
        )}

        {recentlyAddedItems.length > 0 && (
          <ContentRail
            title={isId ? "Rilisan Baru" : "New Releases"}
            items={recentlyAddedItems}
            exploreHref="/watch/episodes"
          />
        )}

        {/* Official Reality Shows, Holiday Vlogs 2026 & Guest Variety / ID Collabs */}
        <CuratedShelvesSection
          eraFilter={eraFilter}
          shortOnly={shortOnly}
          selectedMembers={selectedMembers}
          subIdOnly={subIdOnly}
          activeMemberId={activeProfileId}
        />

        {/* Complete Artwork Collections (Originals, Variety, Performances, Music Shows & Misc) */}
        <HeartsflixArtworkShelves />

        <ShortsRail />

        {awardFestivalItems.length > 0 && (
          <ContentRail
            title={isId ? "Panggung Award & Festival" : "Award & Festival Stages"}
            seriesSlug="stages-specials"
            items={awardFestivalItems}
            showSeriesLabel={false}
          />
        )}

        {performanceVaultItems.length > 0 && (
          <ContentRail
            title={isId ? "Arsip MV & Dance" : "Music Videos & Dance Vault"}
            seriesSlug="stages-specials"
            items={performanceVaultItems}
            showSeriesLabel={false}
          />
        )}

        {starterItems.length > 0 && (
          <ContentRail
            title={isId ? "Sedang Trending" : "Trending Now"}
            items={starterItems}
            exploreHref="/watch/series"
          />
        )}

        {watchAgainItems.length > 0 && (
          <ContentRail
            title={isId ? "Tonton Lagi" : "Watch It Again"}
            items={watchAgainItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromWatchHistory}
          />
        )}

        <SeriesRankRail />

        {orderedSeries
          .filter((s) => s.slug !== "stages-specials")
          .map((s) => {
            const items: RailItem[] = filterEpisodes(
              s.episodes.slice(0, 14).map((ep) => ({
                episode: ep,
                progress: getProgressForVideo(ep.videoId),
              })),
            );
            if (items.length === 0) return null;
            return (
              <ContentRail
                key={s.slug}
                title={s.title}
                seriesSlug={s.slug}
                items={items}
                showSeriesLabel={false}
              />
            );
          })}

        <CastRail />

        {featuredEpisodeItems.length > 0 && (
          <ContentRail
            title={isId ? "Populer Sekarang" : "Popular Now"}
            items={featuredEpisodeItems}
            exploreHref="/watch/episodes"
          />
        )}

        {myListItems.length > 0 && (
          <ContentRail
            title={isId ? "Daftar Saya" : "My List"}
            items={myListItems}
            exploreHref="/watch/my-list"
          />
        )}
      </div>
    </div>
  );
}
