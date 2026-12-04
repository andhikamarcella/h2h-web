"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Play, Search, Plus, Check } from "lucide-react";
import { useWatch } from "./WatchContext";
import { searchWatchCatalog } from "./watch-helpers";

export function WatchSearchClient() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const { series, episodes, isInMyList, toggleMyList } = useWatch();

  const { matchedSeries, matchedEpisodes } = useMemo(
    () => searchWatchCatalog(query, series, episodes),
    [query, series, episodes],
  );

  return (
    <div className="mx-auto max-w-[1480px] px-4 pt-28 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-semibold tracking-[0.22em] text-neutral-400 uppercase">
          Search Catalog
        </p>
        <div className="mt-3 flex items-center gap-3 rounded border border-white/15 bg-[#1b1b1b] px-4 py-3">
          <Search className="h-5 w-5 shrink-0 text-neutral-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by series, episode, member, or topic..."
            className="w-full bg-transparent text-base text-white placeholder:text-neutral-500 focus:outline-none sm:text-lg"
          />
        </div>
      </div>

      {!query.trim() ? (
        <div className="py-16 text-center">
          <p className="text-base text-neutral-300">
            Enter a keyword to search across {series.length} series and{" "}
            {episodes.length} verified episodes.
          </p>
        </div>
      ) : matchedSeries.length === 0 && matchedEpisodes.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-base font-medium text-white">
            No results for &ldquo;{query.trim()}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {matchedSeries.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                Series ({matchedSeries.length})
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {matchedSeries.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/watch/series/${s.slug}`}
                    className="flex items-center gap-3.5 rounded border border-white/10 bg-[#1a1a1a] p-3 transition hover:border-white/30"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                      alt={s.title}
                      className="h-16 w-28 shrink-0 rounded object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {s.title}
                      </p>
                      <p className="mt-0.5 text-xs text-neutral-400">
                        {s.episodes.length} episodes · {s.category}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {matchedEpisodes.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                Episodes ({matchedEpisodes.length})
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {matchedEpisodes.map((ep) => {
                  const saved = isInMyList("episode", ep.videoId);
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
                          loading="lazy"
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
                            className="inline-flex items-center gap-1 rounded bg-white px-2.5 py-1 text-xs font-semibold text-black hover:bg-neutral-200"
                          >
                            <Play className="h-3 w-3 fill-black" />
                            Play
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleMyList("episode", ep.videoId)}
                            className="inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1 text-xs text-neutral-300 hover:border-white/40 hover:text-white"
                          >
                            {saved ? (
                              <>
                                <Check className="h-3 w-3" /> Saved
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3" /> My List
                              </>
                            )}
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
