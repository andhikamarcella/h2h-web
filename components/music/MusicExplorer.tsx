"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, Disc3, ExternalLink, Play, Sparkles } from "lucide-react";
import { DISCOGRAPHY } from "@/lib/data/discography";
import { useAppState } from "@/components/providers/AppStateProvider";

export function MusicExplorer() {
  const { savedAlbums, toggleSavedAlbum } = useAppState();
  const [filter, setFilter] = useState<"All" | "Mini Albums" | "Singles" | "Saved">("All");

  const filtered = DISCOGRAPHY.filter((a) => {
    if (filter === "Saved") return savedAlbums.includes(a.slug);
    if (filter === "Mini Albums") return a.type.toLowerCase().includes("mini album");
    if (filter === "Singles") return a.type.toLowerCase().includes("single");
    return true;
  });

  return (
    <div className="space-y-10">
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["All", "Mini Albums", "Singles", "Saved"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                filter === tab
                  ? "glossy-lemon-btn"
                  : "glass-pill text-[#162442] hover:bg-white"
              }`}
            >
              {tab}
              {tab === "Saved" && ` (${savedAlbums.length})`}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-slate-600">
          Verified releases from{" "}
          <a
            href="https://hearts2heartsofficial.jp/discography/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-sky-600 underline"
          >
            Official Discography
          </a>
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-[2rem] p-12 text-center">
          <Bookmark className="mx-auto h-10 w-10 text-sky-400" />
          <h3 className="font-display mt-3 text-xl font-bold text-[#162442]">
            No saved albums yet
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Bookmark any Hearts2Hearts album to build your personal digital shelf!
          </p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((album) => {
            const isSaved = savedAlbums.includes(album.slug);
            return (
              <article
                key={album.slug}
                className="glass-card group flex flex-col justify-between rounded-[2rem] p-5 transition duration-300 hover:-translate-y-1.5"
              >
                <div>
                  {/* Jewel Case Style Artwork */}
                  <div
                    className={`holo-foil relative overflow-hidden rounded-[1.5rem] border-2 border-white bg-gradient-to-br ${album.accentGradient} p-2.5 shadow-md`}
                  >
                    <Link
                      href={`/music/${album.slug}`}
                      className="relative block aspect-video overflow-hidden rounded-xl border border-white/90"
                    >
                      <Image
                        src={album.coverUrl}
                        alt={album.youtubeTitle}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute right-2 bottom-2 flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white/85 text-sky-600 shadow">
                        <Play className="ml-0.5 h-4 w-4 fill-sky-500" />
                      </span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleSavedAlbum(album.slug)}
                      aria-label={isSaved ? `Unsave ${album.title}` : `Save ${album.title}`}
                      className="glass-pill absolute top-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          isSaved ? "fill-amber-400 text-amber-500" : "text-slate-600"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Album Info */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-800">
                        {album.type}
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {album.releaseDate}
                      </span>
                    </div>

                    <Link href={`/music/${album.slug}`}>
                      <h2 className="font-display mt-2 text-2xl font-bold text-[#162442] group-hover:text-sky-600">
                        {album.title}
                      </h2>
                    </Link>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {album.conceptSummary}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {album.tracks.slice(0, 4).map((t) => (
                        <span
                          key={t.number}
                          className="rounded-full border border-white bg-white/80 px-2.5 py-0.5 text-[10px] font-semibold text-slate-700"
                        >
                          {t.number}. {t.title}
                        </span>
                      ))}
                      {album.tracks.length > 4 && (
                        <span className="rounded-full px-2 py-0.5 text-[10px] font-bold text-sky-600">
                          +{album.tracks.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-2 pt-2">
                  <Link
                    href={`/music/${album.slug}`}
                    className="glossy-btn flex-1 rounded-full py-2.5 text-center text-xs font-bold"
                  >
                    Tracklist &amp; MV
                  </Link>
                  <a
                    href={album.streamingLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-pill inline-flex items-center gap-1 rounded-full px-3.5 py-2.5 text-xs font-bold text-[#162442]"
                  >
                    YouTube <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Music Video Gallery Strip */}
      <section className="glass-card rounded-[2.25rem] p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-2">
          <Disc3 className="h-5 w-5 text-sky-500" />
          <h2 className="font-display text-2xl font-bold text-[#162442]">
            Official Music Video Showcase
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {DISCOGRAPHY.slice(0, 4).map((album) => (
            <div key={album.slug} className="overflow-hidden rounded-3xl border-2 border-white bg-white/80 p-3 shadow-sm">
              <div className="aspect-video overflow-hidden rounded-2xl bg-slate-900">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${album.youtubeId}?rel=0`}
                  title={album.youtubeTitle}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between px-1">
                <span className="font-display text-sm font-bold text-[#162442]">
                  <Sparkles className="mr-1 inline h-3.5 w-3.5 text-amber-500" />
                  {album.title}
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-500">
                  {album.releaseDate}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
