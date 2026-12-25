"use client";

import React from "react";
import Link from "next/link";
import { ExternalLink, Play, Tv } from "lucide-react";
import {
  CURATED_HEARTFLIX_SHELVES,
  getCuratedItemTitle,
  type CuratedShelfItem,
} from "@/lib/watch/curated-shelves";
import { useAppState } from "@/components/providers/AppStateProvider";

export function CuratedShelvesSection({
  eraFilter,
  shortOnly,
  activeMemberId,
}: {
  eraFilter: string;
  shortOnly: boolean;
  activeMemberId: string;
}) {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  const matchesFilters = (item: CuratedShelfItem) => {
    if (eraFilter !== "All" && item.era !== eraFilter) return false;
    if (shortOnly && (item.durationMinutes === undefined || item.durationMinutes > 15)) {
      return false;
    }
    return true;
  };

  return (
    <div className="space-y-6">
      {CURATED_HEARTFLIX_SHELVES.map((shelf) => {
        const items = shelf.items
          .filter(matchesFilters)
          .sort((a, b) => {
            if (activeMemberId === "s2u") return 0;
            const aMatch = a.featuredMembers.includes(activeMemberId) ? 1 : 0;
            const bMatch = b.featuredMembers.includes(activeMemberId) ? 1 : 0;
            return bMatch - aMatch;
          });

        if (items.length === 0) return null;

        return (
          <section key={shelf.id} className="hf-rail-section px-4 sm:px-8 lg:px-14">
            <div className="mb-2.5 flex items-baseline justify-between gap-3">
              <div>
                <h2 className="text-base font-bold tracking-tight text-white sm:text-lg md:text-xl">
                  {isId ? shelf.title.id : shelf.title.en}
                </h2>
                <p className="text-xs text-neutral-400">
                  {isId ? shelf.subtitle.id : shelf.subtitle.en}
                </p>
              </div>
            </div>

            <div className="flex gap-2.5 overflow-x-auto pb-2 [scrollbar-width:none] sm:gap-3 [&::-webkit-scrollbar]:hidden">
              {items.map((item) => {
                const title = getCuratedItemTitle(item, isId);
                const hasPlayer = Boolean(item.youtubeId);
                const thumbUrl = item.youtubeId
                  ? `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`
                  : null;
                const isForBias =
                  activeMemberId !== "s2u" && item.featuredMembers.includes(activeMemberId);

                const cardBody = (
                  <div className="group relative flex h-full w-[240px] shrink-0 flex-col overflow-hidden rounded-[6px] border border-white/10 bg-[#1c1c1c] transition duration-200 hover:border-white/35 hover:bg-[#242424] sm:w-[270px]">
                    <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-[#2a1518] via-[#1c1c1c] to-[#0f172a]">
                      {thumbUrl ? (
                        <img
                          src={thumbUrl}
                          alt={title}
                          loading="lazy"
                          decoding="async"
                          draggable={false}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                          <Tv className="h-7 w-7 text-neutral-400" />
                          <span className="mt-2 line-clamp-2 text-xs font-semibold text-neutral-200">
                            {item.channel || item.platform || "Hearts2Hearts"}
                          </span>
                        </div>
                      )}

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                      {/* Badges */}
                      <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                        {item.isIndonesiaCollab && (
                          <span className="inline-flex items-center gap-1 rounded-[3px] bg-white px-1.5 py-0.5 text-[9px] font-black text-red-700 shadow">
                            <span className="inline-block h-2 w-2.5 overflow-hidden rounded-[1px] border border-black/10">
                              <span className="block h-1/2 bg-[#dc2626]" />
                              <span className="block h-1/2 bg-white" />
                            </span>
                            ID Collab
                          </span>
                        )}
                        {item.isExternalPlatform && item.platform && (
                          <span className="rounded-[3px] bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold text-white shadow">
                            {item.platform}
                          </span>
                        )}
                        {isForBias && (
                          <span className="rounded-[3px] bg-amber-400 px-1.5 py-0.5 text-[9px] font-black text-black shadow">
                            Bias Pick
                          </span>
                        )}
                      </div>

                      {item.duration && (
                        <span className="absolute right-2 bottom-2 rounded-[3px] bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          {item.duration}
                        </span>
                      )}

                      <span className="absolute left-2 bottom-2 flex items-center gap-1 rounded-[3px] bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-200">
                        {hasPlayer ? (
                          <>
                            <Play className="h-2.5 w-2.5 fill-white text-white" /> Watch
                          </>
                        ) : (
                          <>
                            <ExternalLink className="h-2.5 w-2.5" /> Open
                          </>
                        )}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-2.5">
                      <div>
                        <h3 className="line-clamp-2 text-[13px] leading-snug font-bold text-white group-hover:text-[#f5c518]">
                          {title}
                        </h3>
                        <p className="mt-1 truncate text-[11px] text-neutral-400">
                          {item.channel || item.platform || item.era}
                        </p>
                      </div>

                      <div className="mt-2 flex flex-wrap items-center gap-1">
                        <span className="rounded-xs bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-neutral-200">
                          {item.era}
                        </span>
                        {item.subtitles.map((sub) => (
                          <span
                            key={sub}
                            className="rounded-xs border border-white/20 px-1 py-0.5 text-[9px] font-bold text-neutral-300"
                          >
                            {sub}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );

                if (hasPlayer && item.youtubeId) {
                  return (
                    <Link
                      key={item.id}
                      href={`/watch/player/${item.youtubeId}`}
                      className="shrink-0"
                    >
                      {cardBody}
                    </Link>
                  );
                }

                return (
                  <a
                    key={item.id}
                    href={item.watchUrl || `https://www.youtube.com/results?search_query=${encodeURIComponent(title + " Hearts2Hearts")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0"
                  >
                    {cardBody}
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
