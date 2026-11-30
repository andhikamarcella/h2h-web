"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  FEATURED_SPOTLIGHT_VIDEO_IDS,
  type WatchEpisode,
} from "@/lib/watch/catalog";
import { FeaturedHero } from "./FeaturedHero";
import { ContentRail, type RailItem } from "./ContentRail";
import { SeriesRankRail } from "./SeriesRankRail";
import { ShortsRail } from "./ShortsRail";
import { CastRail } from "./CastRail";
import { useWatch } from "./WatchContext";

/** Episode 1 & flagship series openers across all collections */
const EPISODE_ONE_STARTER_IDS = [
  "pw83vg3mW-4", // Two Three H2H EP.9 (Newest)
  "E9aYK1-8m04", // Two Three H2H EP.1
  "R6Wz7CSLxTc", // S2cret Diary EP.1
  "iHNHdNlSWxA", // Crunchy Hearts EP.1
  "F-qx8VX25Wk", // BH2ND Debut Showcase
  "E4eggaqtjr8", // Solo Vlog Starter (Bali)
  "XKo65ZqapTU", // 2026 MAMA Performance Practice
  "Ay7nG31ayEM", // Hearts Chase EP.1
  "O130JxSAJcE", // Solo Vlog (Jiwoo Guam)
  "uyHkwnkTVwU", // BH2ND Jakarta
];

function shuffleStrings(input: string[]): string[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function WatchHomeClient() {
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
    hydrated,
  } = useWatch();

  // Client-shuffled starter + random live picks & rotated series rail order (SSR-safe)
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
      // Mix EP.1 starters with newest live uploads and 2 completely random catalog episodes
      const randomPool = shuffleStrings(episodes.map((e) => e.videoId)).slice(0, 3);
      const combinedPool = Array.from(
        new Set([...recentlyAddedIds.slice(0, 3), ...EPISODE_ONE_STARTER_IDS, ...randomPool]),
      );
      setStarterOrderIds(shuffleStrings(combinedPool).slice(0, 12));
      setSeriesSlugsOrder(shuffleStrings(series.map((s) => s.slug)));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [series, episodes, recentlyAddedIds, catalogSyncedAt]);

  const orderedSeries = useMemo(() => {
    const map = new Map(series.map((s) => [s.slug, s]));
    const resolved = seriesSlugsOrder
      .map((slug) => map.get(slug as (typeof series)[number]["slug"]))
      .filter((s): s is (typeof series)[number] => Boolean(s));
    return resolved.length === series.length ? resolved : series;
  }, [series, seriesSlugsOrder]);

  const starterItems = useMemo<RailItem[]>(() => {
    const items: RailItem[] = [];
    for (const id of starterOrderIds) {
      const ep = getEpisode(id);
      if (ep) {
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return items;
  }, [starterOrderIds, getEpisode, getProgressForVideo]);

  const continueWatchingItems = useMemo<RailItem[]>(() => {
    if (!hydrated) return [];
    const list: RailItem[] = [];
    for (const entry of continueWatching) {
      const ep = getEpisode(entry.videoId);
      if (ep) {
        list.push({ episode: ep, progress: entry });
      }
    }
    return list;
  }, [hydrated, continueWatching, getEpisode]);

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
    return items;
  }, [hydrated, watchHistory, getEpisode, getProgressForVideo]);

  const recentlyAddedItems = useMemo<RailItem[]>(() => {
    const items: RailItem[] = [];
    const seen = new Set<string>();
    for (const id of recentlyAddedIds) {
      const ep = getEpisode(id);
      if (ep && !seen.has(ep.videoId)) {
        seen.add(ep.videoId);
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return items;
  }, [recentlyAddedIds, getEpisode, getProgressForVideo]);

  const featuredEpisodeItems = useMemo<RailItem[]>(() => {
    const items: RailItem[] = [];
    for (const id of FEATURED_SPOTLIGHT_VIDEO_IDS) {
      const ep = getEpisode(id);
      if (ep) {
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return items;
  }, [getEpisode, getProgressForVideo]);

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
    return items;
  }, [hydrated, myList, getEpisode, getSeries, getProgressForVideo]);

  return (
    <div className="min-h-screen bg-[#141414]">
      <FeaturedHero />

      <div className="relative z-20 -mt-12 space-y-1 pb-12 sm:-mt-20 sm:space-y-2">
        {continueWatchingItems.length > 0 && (
          <ContentRail
            title="Continue Watching"
            subtitle="Pick up right where you paused"
            items={continueWatchingItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromContinueWatching}
          />
        )}

        <ContentRail
          title="Recently Added · Live Uploads"
          subtitle="Latest Hearts2Hearts releases synced directly from YouTube"
          items={recentlyAddedItems}
          exploreHref="/watch/episodes"
        />

        {/* Netflix Fast-Laughs / Portrait Shorts Strip */}
        <ShortsRail />

        <ContentRail
          title="Start Watching · Episode 1 & Random Picks"
          subtitle="Fresh mix of series openers and randomized picks every visit"
          items={starterItems}
          exploreHref="/watch/series"
        />

        {watchAgainItems.length > 0 && (
          <ContentRail
            title="Watch It Again"
            subtitle="Episodes you finished or marked watched"
            items={watchAgainItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromWatchHistory}
          />
        )}

        {/* Landscape Netflix-Ranked Official Series Lineup */}
        <SeriesRankRail />

        {orderedSeries.map((s) => {
          const items: RailItem[] = s.episodes.slice(0, 20).map((ep) => ({
            episode: ep,
            progress: getProgressForVideo(ep.videoId),
          }));
          const subtitle =
            s.nativeTitle && s.nativeTitle !== s.title
              ? `${s.nativeTitle} · ${s.episodes.length} episodes`
              : `${s.episodes.length} episodes`;
          return (
            <ContentRail
              key={s.slug}
              title={s.title}
              subtitle={subtitle}
              seriesSlug={s.slug}
              items={items}
              showSeriesLabel={false}
            />
          );
        })}

        {/* Starring Hearts2Hearts Interactive Cast Lineup */}
        <CastRail />

        <ContentRail
          title="Popular Hearts2Hearts Episodes"
          subtitle="Signature debut, variety, and stage milestones"
          items={featuredEpisodeItems}
          exploreHref="/watch/episodes"
        />

        {myListItems.length > 0 && (
          <ContentRail
            title="My List"
            subtitle={`${myListItems.length} saved`}
            items={myListItems}
            exploreHref="/watch/my-list"
          />
        )}
      </div>
    </div>
  );
}
