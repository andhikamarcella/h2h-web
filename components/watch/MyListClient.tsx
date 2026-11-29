"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Play, Trash2, Info } from "lucide-react";
import type { WatchEpisode, WatchSeries } from "@/lib/watch/catalog";
import { useWatch } from "./WatchContext";
import { formatRemainingTime } from "./watch-helpers";

export function MyListClient() {
  const {
    myList,
    getSeries,
    getEpisode,
    toggleMyList,
    openInfoModal,
    getProgressForVideo,
    hydrated,
  } = useWatch();

  const savedSeries = useMemo(() => {
    const list: WatchSeries[] = [];
    for (const entry of myList) {
      if (entry.type === "series") {
        const found = getSeries(entry.id);
        if (found) list.push(found);
      }
    }
    return list;
  }, [myList, getSeries]);

  const savedEpisodes = useMemo(() => {
    const list: WatchEpisode[] = [];
    for (const entry of myList) {
      if (entry.type === "episode") {
        const found = getEpisode(entry.id);
        if (found) list.push(found);
      }
    }
    return list;
  }, [myList, getEpisode]);

  return (
    <div className="mx-auto max-w-[1480px] px-4 pt-24 pb-20 sm:px-8 lg:px-12">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-semibold tracking-[0.22em] text-neutral-400 uppercase">
          Personal Queue
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          My List
        </h1>
        <p className="mt-1.5 text-sm text-neutral-400">
          Series and episodes saved in this browser for instant playback.
        </p>
      </div>

      {!hydrated ? (
        <div className="py-16 text-sm text-neutral-400">Loading saved list...</div>
      ) : savedSeries.length === 0 && savedEpisodes.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-lg font-semibold text-white">
            Your Watch list is currently empty.
          </p>
          <p className="mt-2 text-sm text-neutral-400">
            Select &ldquo;+ My List&rdquo; on any Hearts2Hearts series or
            episode to save it here.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/watch"
              className="rounded bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-neutral-200"
            >
              Browse Watch Home
            </Link>
            <Link
              href="/watch/series"
              className="rounded border border-white/25 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
            >
              Explore Series
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-12">
          {savedSeries.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-white">
                Saved Series ({savedSeries.length})
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {savedSeries.map((s) => (
                  <article
                    key={s.slug}
                    className="overflow-hidden rounded-md border border-white/10 bg-[#1a1a1a]"
                  >
                    <Link
                      href={`/watch/series/${s.slug}`}
                      className="relative block aspect-video w-full bg-black"
                    >
                      <img
                        src={`https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                        alt={s.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                      <span className="absolute bottom-3 left-3 rounded bg-black/75 px-2 py-0.5 text-xs font-medium text-neutral-200">
                        {s.episodes.length} Episodes
                      </span>
                    </Link>
                    <div className="p-4">
                      <Link
                        href={`/watch/series/${s.slug}`}
                        className="text-base font-bold text-white hover:underline"
                      >
                        {s.title}
                      </Link>
                      <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
                        {s.tagline}
                      </p>
                      <div className="mt-4 flex items-center gap-2">
                        {s.episodes[0] && (
                          <Link
                            href={`/watch/player/${s.episodes[0].videoId}`}
                            className="inline-flex items-center gap-1.5 rounded bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200"
                          >
                            <Play className="h-3.5 w-3.5 fill-black" />
                            Play
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openInfoModal(s.slug)}
                          className="inline-flex items-center gap-1 rounded border border-white/20 px-3 py-1.5 text-xs text-neutral-200 hover:border-white/50 hover:text-white"
                        >
                          <Info className="h-3.5 w-3.5" /> Details
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleMyList("series", s.slug)}
                          className="ml-auto inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1.5 text-xs text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                          aria-label={`Remove ${s.title} from My List`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {savedEpisodes.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-white">
                Saved Episodes ({savedEpisodes.length})
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {savedEpisodes.map((ep) => {
                  const epProgress = getProgressForVideo(ep.videoId);
                  return (
                    <article
                      key={ep.videoId}
                      className="flex flex-col overflow-hidden rounded border border-white/10 bg-[#1a1a1a]"
                    >
                      <Link
                        href={`/watch/player/${ep.videoId}`}
                        className="relative aspect-video w-full bg-black"
                      >
                        <img
                          src={ep.thumbnailFallback}
                          alt={ep.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-neutral-200 tabular-nums">
                          {ep.duration}
                        </span>
                      </Link>
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <p className="text-[11px] text-neutral-400">
                            {ep.seriesTitle}
                            {ep.episodeNumber !== undefined
                              ? ` · EP.${ep.episodeNumber}`
                              : ""}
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
                        <div className="mt-3 flex items-center gap-2">
                          <Link
                            href={`/watch/player/${ep.videoId}`}
                            className="inline-flex items-center gap-1 rounded bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200"
                          >
                            <Play className="h-3 w-3 fill-black" />
                            {epProgress ? "Resume" : "Play"}
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleMyList("episode", ep.videoId)}
                            className="ml-auto inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1.5 text-xs text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                            aria-label={`Remove ${ep.title} from My List`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
