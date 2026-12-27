"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, CheckCircle2, ExternalLink, Headphones, Play, Plus, Tv } from "lucide-react";
import {
  CARRD_GROUP_LABELS,
  type CarrdEpisodeItem,
  type CarrdExtraSeries,
} from "@/lib/watch/carrd-collections";
import { useAppState } from "@/components/providers/AppStateProvider";
import { NetflixRateButton, RatingScoreBadge } from "./NetflixRateButton";
import { useRatings } from "./RatingsContext";
import { useWatch } from "./WatchContext";

export function CollectionDetailClient({
  collection,
}: {
  collection: CarrdExtraSeries;
}) {
  const { resolvedLanguage } = useAppState();
  const { isWatched, toggleWatched, isInMyList, toggleMyList } = useWatch();
  const { getAggregatedSummary } = useRatings();
  const isId = resolvedLanguage === "id";

  // Inline player state for Archive.org embeds, MP4s, or Spotify episodes
  const firstInlineIdx = collection.episodes.findIndex(
    (e) => e.archiveEmbedUrl || e.archiveMp4Url || e.spotifyEpisodeId,
  );
  const [activeInlineIdx, setActiveInlineIdx] = useState<number>(
    firstInlineIdx >= 0 ? firstInlineIdx : -1,
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const ep of collection.episodes) {
      if (ep.category) set.add(ep.category);
    }
    return Array.from(set);
  }, [collection.episodes]);

  const visibleEpisodes = useMemo(() => {
    if (categoryFilter === "all") return collection.episodes;
    return collection.episodes.filter((ep) => ep.category === categoryFilter);
  }, [collection.episodes, categoryFilter]);

  const activeInlineEp =
    activeInlineIdx >= 0 ? collection.episodes[activeInlineIdx] : undefined;

  const firstYtEp = collection.episodes.find((e) => e.youtubeId);
  const groupLabel = CARRD_GROUP_LABELS[collection.group];

  const trackKey = (ep: CarrdEpisodeItem) => ep.youtubeId || `${collection.slug}-${ep.number}`;
  const collectionRating = getAggregatedSummary(
    `collection:${collection.slug}`,
    collection.episodes.map((ep) => `video:${trackKey(ep)}`),
  );
  const watchedTotal = collection.episodes.filter((e) => isWatched(trackKey(e))).length;
  const progressPct =
    collection.episodes.length > 0
      ? Math.round((watchedTotal / collection.episodes.length) * 100)
      : 0;

  const getEpisodeThumb = (ep: CarrdEpisodeItem) => {
    if (ep.thumbnail) return ep.thumbnail;
    if (ep.youtubeId) return `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`;
    return collection.poster;
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pt-20 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/watch/series"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {isId ? "Semua Serial" : "All Series"}
        </Link>
        <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-neutral-300">
          {isId ? groupLabel.id : groupLabel.en}
        </span>
      </div>

      {/* Inline Embed Player for Archive.org / MP4 / Spotify OR Hero Poster Banner */}
      {activeInlineEp ? (
        <section className="overflow-hidden rounded-xl border border-white/15 bg-black shadow-2xl">
          {activeInlineEp.archiveEmbedUrl ? (
            <div className="aspect-video w-full bg-black">
              <iframe
                key={activeInlineEp.archiveEmbedUrl}
                src={activeInlineEp.archiveEmbedUrl}
                title={activeInlineEp.title}
                className="h-full w-full"
                allow="autoplay; fullscreen"
                allowFullScreen
              />
            </div>
          ) : activeInlineEp.archiveMp4Url ? (
            <div className="aspect-video w-full bg-black">
              <video
                key={activeInlineEp.archiveMp4Url}
                src={activeInlineEp.archiveMp4Url}
                controls
                playsInline
                poster={collection.poster}
                className="h-full w-full bg-black"
              />
            </div>
          ) : activeInlineEp.spotifyEpisodeId ? (
            <div className="bg-[#181818] p-4 sm:p-6">
              <iframe
                key={activeInlineEp.spotifyEpisodeId}
                src={`https://open.spotify.com/embed/episode/${activeInlineEp.spotifyEpisodeId}?utm_source=generator&theme=0`}
                title={activeInlineEp.title}
                className="h-[232px] w-full rounded-xl"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              />
            </div>
          ) : null}

          <div className="border-t border-white/10 bg-[#1a1a1a] p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-bold tracking-wider text-[#e50914] uppercase">
                {isId ? "Sedang Diputar" : "Now Playing"} · EP.{activeInlineEp.number}
              </p>
              <RatingScoreBadge summary={collectionRating} />
            </div>
            <h1 className="mt-1 text-xl font-bold text-white sm:text-2xl">
              {activeInlineEp.title}
            </h1>
            <p className="mt-1 text-xs text-neutral-400">
              {collection.title} · {collection.year} · {collection.rating} ·{" "}
              {collection.language}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <NetflixRateButton
                targetKey={`collection:${collection.slug}`}
                variant="pill"
                align="left"
              />
              <NetflixRateButton
                targetKey={`video:${trackKey(activeInlineEp)}`}
                variant="circle"
                align="left"
              />
            </div>
          </div>
        </section>
      ) : (
        <section className="overflow-hidden rounded-xl border border-white/15 bg-[#181818]">
          <div className="relative aspect-video w-full overflow-hidden bg-black sm:aspect-[21/9]">
            <img
              src={collection.poster}
              alt={collection.title}
              draggable={false}
              className="h-full w-full object-cover object-center"
            />
          </div>
          <div className="border-t border-white/10 bg-[#1a1a1a] p-4 sm:p-6">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-neutral-300">
              <span className="rounded bg-[#e50914] px-2 py-0.5 text-[10px] font-bold text-white uppercase">
                {isId ? groupLabel.id : groupLabel.en}
              </span>
              <RatingScoreBadge summary={collectionRating} />
              <span>{collection.year}</span>
              <span>·</span>
              <span>{collection.rating}</span>
              <span>·</span>
              <span>
                {collection.episodes.length} {isId ? "Episode" : "Episodes"}
              </span>
              <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px]">
                {collection.language}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {collection.title}
            </h1>
            <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
              {firstYtEp && (
                <Link
                  href={`/watch/player/${firstYtEp.youtubeId}`}
                  className="inline-flex items-center gap-1.5 rounded bg-white px-5 py-2.5 text-xs font-bold text-black transition hover:bg-neutral-200 sm:text-sm"
                >
                  <Play className="h-4 w-4 fill-black" />
                  {isId ? "Putar Episode 1" : "Play Episode 1"}
                </Link>
              )}
              <NetflixRateButton
                targetKey={`collection:${collection.slug}`}
                variant="pill"
                align="left"
              />
            </div>
          </div>
        </section>
      )}

      {/* Synopsis / Metadata */}
      <div className="mt-5 rounded-xl border border-white/10 bg-[#1a1a1a] p-4 sm:p-6">
        <p className="text-sm leading-relaxed text-neutral-200">
          {collection.description}
        </p>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-neutral-400">
          <p>
            <strong className="text-neutral-200">{isId ? "Pemeran:" : "Cast:"}</strong>{" "}
            {collection.cast}
          </p>
          <p>
            <strong className="text-neutral-200">{isId ? "Genre:" : "Genres:"}</strong>{" "}
            {collection.genres}
          </p>
        </div>

        {/* Collection Marathon Progress Bar */}
        <div className="mt-4">
          <div className="mb-1 flex items-center justify-between text-[11px] font-semibold">
            <span
              className={
                progressPct >= 100
                  ? "inline-flex items-center gap-1 text-emerald-400"
                  : "text-neutral-400"
              }
            >
              {progressPct >= 100 && <CheckCircle2 className="h-3 w-3" />}
              {watchedTotal}/{collection.episodes.length}{" "}
              {isId ? "ditonton" : "watched"}
            </span>
            <span className="font-mono text-neutral-300">{progressPct}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className={`h-full transition-all duration-300 ${
                progressPct >= 100 ? "bg-emerald-400" : "bg-[#e50914]"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category Sub-Tabs (if present in data) */}
      {categories.length > 1 && (
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
              categoryFilter === "all"
                ? "bg-white text-black"
                : "border border-white/15 bg-[#222] text-neutral-300 hover:border-white/40"
            }`}
          >
            {isId ? "Semua" : "All"} ({collection.episodes.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                categoryFilter === cat
                  ? "bg-white text-black"
                  : "border border-white/15 bg-[#222] text-neutral-300 hover:border-white/40"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Episode Grid */}
      <div className="mt-6">
        <h2 className="mb-4 text-lg font-bold text-white sm:text-xl">
          {isId ? "Daftar Episode" : "Episodes"} ({visibleEpisodes.length})
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleEpisodes.map((ep) => {
            const globalIdx = collection.episodes.indexOf(ep);
            const isInline = Boolean(
              ep.archiveEmbedUrl || ep.archiveMp4Url || ep.spotifyEpisodeId,
            );
            const isSelected = activeInlineIdx === globalIdx;
            const thumb = getEpisodeThumb(ep);
            const isYtThumb = !ep.thumbnail && Boolean(ep.youtubeId);
            const epKey = trackKey(ep);
            const watched = isWatched(epKey);
            const saved = ep.youtubeId ? isInMyList("episode", ep.youtubeId) : false;

            const cardInner = (
              <>
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <img
                    src={thumb}
                    alt={ep.title}
                    loading="lazy"
                    decoding="async"
                    onError={(e) => {
                      if (e.currentTarget.src !== collection.poster) {
                        e.currentTarget.src = collection.poster;
                      }
                    }}
                    className={`h-full w-full object-cover transition duration-300 group-hover:scale-[1.06] ${
                      isYtThumb ? "scale-[1.04]" : ""
                    }`}
                  />
                  <span className="absolute top-2 left-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    EP.{ep.number}
                  </span>
                  {ep.duration && (
                    <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                      {ep.duration}
                    </span>
                  )}
                  <span
                    className={`absolute bottom-2 left-2 inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold text-white ${
                      ep.externalUrl
                        ? "bg-sky-600"
                        : ep.spotifyEpisodeId
                          ? "bg-emerald-600"
                          : "bg-[#e50914]"
                    }`}
                  >
                    {ep.spotifyEpisodeId ? (
                      <>
                        <Headphones className="h-2.5 w-2.5" />{" "}
                        {isId ? "Dengarkan" : "Listen"}
                      </>
                    ) : ep.externalUrl ? (
                      <>
                        <Tv className="h-2.5 w-2.5" /> Mnet Plus{" "}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </>
                    ) : (
                      <>
                        <Play className="h-2.5 w-2.5 fill-white" />{" "}
                        {isSelected
                          ? isId
                            ? "Diputar"
                            : "Playing"
                          : isId
                            ? "Tonton"
                            : "Watch"}
                      </>
                    )}
                  </span>
                </div>
                <div className="flex flex-1 flex-col justify-between p-3">
                  <h3 className="line-clamp-2 text-xs leading-snug font-bold text-white group-hover:text-amber-300 sm:text-sm">
                    {ep.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="truncate text-[10px] font-medium text-neutral-400">
                      {ep.category || collection.year}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleWatched(epKey);
                        }}
                        aria-label={watched ? "Mark unwatched" : "Mark watched"}
                        title={isId ? (watched ? "Sudah ditonton" : "Tandai selesai") : watched ? "Watched" : "Mark watched"}
                        className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border text-[10px] transition ${
                          watched
                            ? "border-emerald-400 bg-emerald-500 text-black"
                            : "border-white/25 bg-black/40 text-neutral-300 hover:border-white"
                        }`}
                      >
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </button>
                      {ep.youtubeId && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleMyList("episode", ep.youtubeId!);
                          }}
                          aria-label={saved ? "Remove from My List" : "Add to My List"}
                          title={isId ? (saved ? "Hapus dari Daftar" : "Simpan ke Daftar") : saved ? "In My List" : "Add to My List"}
                          className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border text-[10px] transition ${
                            saved
                              ? "border-white bg-white text-black"
                              : "border-white/25 bg-black/40 text-neutral-300 hover:border-white"
                          }`}
                        >
                          {saved ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </>
            );

            if (ep.youtubeId) {
              return (
                <Link
                  key={`${ep.number}-${ep.youtubeId}`}
                  href={`/watch/player/${ep.youtubeId}`}
                  className="group flex flex-col overflow-hidden rounded-lg border border-white/10 bg-[#1a1a1a] transition hover:border-white/35"
                >
                  {cardInner}
                </Link>
              );
            }

            if (isInline) {
              return (
                <button
                  key={`${ep.number}-${ep.title}`}
                  type="button"
                  onClick={() => {
                    setActiveInlineIdx(globalIdx);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left transition ${
                    isSelected
                      ? "border-[#e50914] bg-[#221617]"
                      : "border-white/10 bg-[#1a1a1a] hover:border-white/35"
                  }`}
                >
                  {cardInner}
                </button>
              );
            }

            return (
              <a
                key={`${ep.number}-${ep.externalUrl}`}
                href={ep.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col overflow-hidden rounded-lg border border-white/10 bg-[#1a1a1a] transition hover:border-sky-400/50"
              >
                {cardInner}
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );
}
