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
    for (const id of recentlyAddedIds.slice(0, 14)) {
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

      <div className="hf-tv-rails-wrap relative z-20 mt-3 space-y-2 pb-10 md:-mt-16 md:space-y-4 lg:-mt-20">
        {!hydrated && <NetflixRailSkeleton titleWidth="w-40" />}
        {continueWatchingItems.length > 0 && (
          <ContentRail
            title="Continue Watching"
            items={continueWatchingItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromContinueWatching}
          />
        )}

        <ContentRail
          title="New on Heartflix"
          items={recentlyAddedItems}
          exploreHref="/watch/episodes"
        />

        <ShortsRail />

        <ContentRail
          title="Trending Now"
          items={starterItems}
          exploreHref="/watch/series"
        />

        {watchAgainItems.length > 0 && (
          <ContentRail
            title="Watch It Again"
            items={watchAgainItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromWatchHistory}
          />
        )}

        <SeriesRankRail />

        {orderedSeries.map((s) => {
          const items: RailItem[] = s.episodes.slice(0, 14).map((ep) => ({
            episode: ep,
            progress: getProgressForVideo(ep.videoId),
          }));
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

        <ContentRail
          title="Popular on Heartflix"
          items={featuredEpisodeItems}
          exploreHref="/watch/episodes"
        />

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
