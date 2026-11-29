"use client";

import React, { useMemo } from "react";
import {
  FEATURED_SPOTLIGHT_VIDEO_IDS,
  RECENTLY_ADDED_VIDEO_IDS,
  type WatchEpisode,
} from "@/lib/watch/catalog";
import { FeaturedHero } from "./FeaturedHero";
import { ContentRail, type RailItem } from "./ContentRail";
import { SeriesRankRail } from "./SeriesRankRail";
import { useWatch } from "./WatchContext";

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
        {/* Continue Watching (persisted timestamp & last-watched tracking) */}
        {continueWatchingItems.length > 0 && (
          <ContentRail
            title="Continue Watching"
            subtitle="Resume right where you left off"
            items={continueWatchingItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromContinueWatching}
          />
        )}

        {/* Watch It Again (completed or marked-watched history) */}
        {watchAgainItems.length > 0 && (
          <ContentRail
            title="Watch It Again"
            subtitle="Episodes you finished or marked watched"
            items={watchAgainItems}
            exploreHref="/watch/my-list"
            onRemoveProgress={removeFromWatchHistory}
          />
        )}

        {/* Six Dedicated Series Rails */}
        {series.map((s) => {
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

        {/* Netflix-style Ranked Lineup for the 6 Official Series */}
        <SeriesRankRail />

        {/* Recently Added */}
        <ContentRail
          title="Recently Added"
          subtitle="Latest uploads across playlists"
          items={recentlyAddedItems}
          exploreHref="/watch/episodes"
        />

        {/* Popular Hearts2Hearts Episodes */}
        <ContentRail
          title="Popular Hearts2Hearts Episodes"
          subtitle="Signature debut, variety, and stage milestones"
          items={featuredEpisodeItems}
          exploreHref="/watch/episodes"
        />

        {/* Conditional My List Rail */}
        {myListItems.length > 0 && (
          <ContentRail
            title="My List"
            subtitle={`${myListItems.length} saved in your Heartflix watchlist`}
            items={myListItems}
            exploreHref="/watch/my-list"
          />
        )}
      </div>
    </div>
  );
}
