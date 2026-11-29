"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  FEATURED_SPOTLIGHT_VIDEO_IDS,
  RECENTLY_ADDED_VIDEO_IDS,
  type WatchEpisode,
} from "@/lib/watch/catalog";
import { FeaturedHero } from "./FeaturedHero";
import { ContentRail, type RailItem } from "./ContentRail";
import { SeriesRankRail } from "./SeriesRankRail";
import { CastRail } from "./CastRail";
import { useWatch } from "./WatchContext";

/** Episode 1 & flagship series openers across all 6 collections */
const EPISODE_ONE_STARTER_IDS = [
  "E9aYK1-8m04", // Two Three H2H EP.1
  "R6Wz7CSLxTc", // S2cret Diary EP.1
  "iHNHdNlSWxA", // Crunchy Hearts EP.1
  "F-qx8VX25Wk", // BH2ND Debut Showcase
  "E4eggaqtjr8", // Solo Vlog Starter (Bali)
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

  // Client-shuffled EP.1 picks & rotated series rail order (SSR-safe default)
  const [starterOrderIds, setStarterOrderIds] = useState<string[]>(
    EPISODE_ONE_STARTER_IDS,
  );
  const [seriesSlugsOrder, setSeriesSlugsOrder] = useState<string[]>(() => [
    "two-three-h2h",
    "s2cret-diary",
    "crunchy-hearts",
    "bh2nd",
    "solo-unit-vlogs",
    "hearts-chase",
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStarterOrderIds(shuffleStrings(EPISODE_ONE_STARTER_IDS));
      setSeriesSlugsOrder(
        shuffleStrings(series.map((s) => s.slug)),
      );
    }, 0);
    return () => window.clearTimeout(timer);
  }, [series]);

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
    for (const id of RECENTLY_ADDED_VIDEO_IDS) {
      const ep = getEpisode(id);
      if (ep) {
        items.push({ episode: ep, progress: getProgressForVideo(ep.videoId) });
      }
    }
    return items;
  }, [getEpisode, getProgressForVideo]);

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
          title="Start Watching · Episode 1 Picks"
          subtitle="Jump straight into any Hearts2Hearts series"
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
          title="Recently Added"
          subtitle="Latest uploads across official playlists"
          items={recentlyAddedItems}
          exploreHref="/watch/episodes"
        />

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
