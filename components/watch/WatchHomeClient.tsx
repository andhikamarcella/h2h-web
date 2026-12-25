"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Shuffle } from "lucide-react";
import {
  FEATURED_SPOTLIGHT_VIDEO_IDS,
  type WatchEpisode,
} from "@/lib/watch/catalog";
import { HEARTFLIX_ERA_FILTERS } from "@/lib/watch/curated-shelves";
import { FeaturedHero } from "./FeaturedHero";
import { ContentRail, type RailItem } from "./ContentRail";
import { CuratedShelvesSection } from "./CuratedShelvesSection";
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
  "Ay7nG31ayEM", // Hearts Chase EP.1
  "VWUfiEFptYY", // Two Three H2H EP.0
  "q-uF3WtQWow", // Chat Hearts2Hearts Teaser
  "R6Wz7CSLxTc", // S2cret Diary EP.1
  "iHNHdNlSWxA", // The Chase MV Commentary
  "E4eggaqtjr8", // Carmen Bali Vlog
];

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

export function WatchHomeClient() {
  const router = useRouter();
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
    hydrated,
  } = useWatch();

  const [eraFilter, setEraFilter] = useState<string>("All");
  const [shortOnly, setShortOnly] = useState(false);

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

  const filterEpisodes = useMemo(() => {
    return (list: RailItem[]) =>
      list.filter(({ episode }) => {
        if (shortOnly && episode.durationSeconds > 15 * 60) return false;
        if (!matchesEra(episode, eraFilter)) return false;
        return true;
      });
  }, [eraFilter, shortOnly]);

  const orderedSeries = useMemo(() => {
    const map = new Map(series.map((s) => [s.slug, s]));
    const resolved = seriesSlugsOrder
      .map((slug) => map.get(slug as (typeof series)[number]["slug"]))
      .filter((s): s is (typeof series)[number] => Boolean(s));
    return resolved.length === series.length ? resolved : series;
  }, [series, seriesSlugsOrder]);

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

  const starterItems = useMemo<RailItem[]>(() => {
    const items: RailItem[] = [];
    for (const id of starterOrderIds) {
      const ep = getEpisode(id);
      if (ep) {
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return filterEpisodes(items);
  }, [starterOrderIds, getEpisode, getProgressForVideo, filterEpisodes]);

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
    const pool = episodes.filter((ep) => {
      if (shortOnly && ep.durationSeconds > 15 * 60) return false;
      return matchesEra(ep, eraFilter);
    });
    const list = pool.length > 0 ? pool : episodes;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) {
      router.push(`/watch/player/${pick.videoId}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#141414]">
      <FeaturedHero />

      <div className="hf-tv-rails-wrap relative z-20 mt-3 space-y-4 pb-10 md:-mt-16 md:space-y-5 lg:-mt-20">
        {/* Quick Filter Bar: Era, Duration (<15m), Surprise Me! */}
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2.5 px-4 sm:px-8 lg:px-14">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {HEARTFLIX_ERA_FILTERS.map((era) => {
              const active = eraFilter === era;
              return (
                <button
                  key={era}
                  type="button"
                  onClick={() => setEraFilter(era)}
                  className={`shrink-0 cursor-pointer rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                    active
                      ? "border-white bg-white text-black"
                      : "border-white/25 bg-black/55 text-neutral-200 hover:border-white/60"
                  }`}
                >
                  {era}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShortOnly((v) => !v)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                shortOnly
                  ? "border-[#e50914] bg-[#e50914] text-white"
                  : "border-white/25 bg-black/55 text-neutral-200 hover:border-white/60"
              }`}
            >
              <Clock className="h-3 w-3" />
              {"< 15 min"}
            </button>
          </div>

          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#e50914]"
          >
            <Shuffle className="h-3 w-3" />
            Surprise Me!
          </button>
        </div>

        {!hydrated && <NetflixRailSkeleton titleWidth="w-40" />}

        {continueWatchingItems.length > 0 && (
          <ContentRail
            title="Continue Watching"
            items={continueWatchingItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromContinueWatching}
          />
        )}

        {topPicksForProfile.length > 0 && (
          <ContentRail
            title={`Top Picks for ${activeProfile.name}`}
            items={topPicksForProfile}
            exploreHref="/watch/series"
          />
        )}

        {newToS2UItems.length > 0 && (
          <ContentRail
            title="New to S2U? Start Here"
            items={newToS2UItems}
            exploreHref="/watch/series/hearts-chase"
          />
        )}

        {recentlyAddedItems.length > 0 && (
          <ContentRail
            title="New Releases"
            items={recentlyAddedItems}
            exploreHref="/watch/episodes"
          />
        )}

        {/* Official Reality Shows, Holiday Vlogs 2026 & Guest Variety / ID Collabs */}
        <CuratedShelvesSection
          eraFilter={eraFilter}
          shortOnly={shortOnly}
          activeMemberId={activeProfileId}
        />

        <ShortsRail />

        {awardFestivalItems.length > 0 && (
          <ContentRail
            title="Award & Festival Stages"
            seriesSlug="stages-specials"
            items={awardFestivalItems}
            showSeriesLabel={false}
          />
        )}

        {performanceVaultItems.length > 0 && (
          <ContentRail
            title="Music Videos & Dance Vault"
            seriesSlug="stages-specials"
            items={performanceVaultItems}
            showSeriesLabel={false}
          />
        )}

        {starterItems.length > 0 && (
          <ContentRail
            title="Trending Now"
            items={starterItems}
            exploreHref="/watch/series"
          />
        )}

        {watchAgainItems.length > 0 && (
          <ContentRail
            title="Watch It Again"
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
            title="Popular Now"
            items={featuredEpisodeItems}
            exploreHref="/watch/episodes"
          />
        )}

        {myListItems.length > 0 && (
          <ContentRail
            title="My List"
            items={myListItems}
            exploreHref="/watch/my-list"
          />
        )}
      </div>
    </div>
  );
}
