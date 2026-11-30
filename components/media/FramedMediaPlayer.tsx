"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ExternalLink, Flame, Maximize2, Minimize2, Play, Tv } from "lucide-react";
import { DISCOGRAPHY } from "@/lib/data/discography";
import { OFFICIAL_DESTINATIONS } from "@/lib/data/socials";
import type { LiveUpdateItem } from "@/app/api/updates/route";

type MediaPlatform = "youtube" | "shorts" | "tiktok" | "instagram" | "weverse";

export function FramedMediaPlayer() {
  const [platform, setPlatform] = useState<MediaPlatform>("youtube");
  const [selectedVideoIdx, setSelectedVideoIdx] = useState(1); // Lemon Tang default
  const [fullscreen, setFullscreen] = useState(false);
  const [liveShorts, setLiveShorts] = useState<LiveUpdateItem[]>([]);
  const [activeShortIdx, setActiveShortIdx] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadLiveShorts() {
      try {
        const res = await fetch("/api/updates");
        if (!res.ok) return;
        const json = (await res.json()) as { liveShorts?: LiveUpdateItem[] };
        if (active && Array.isArray(json.liveShorts)) {
          setLiveShorts(json.liveShorts);
        }
      } catch {
        // Fallback gracefully if offline.
      }
    }
    void loadLiveShorts();
    return () => {
      active = false;
    };
  }, []);

  const selectedAlbum = DISCOGRAPHY[selectedVideoIdx] ?? DISCOGRAPHY[0];
  const activeShort = liveShorts[activeShortIdx];

  const logoById = Object.fromEntries(
    OFFICIAL_DESTINATIONS.map((d) => [d.id, d.logoUrl])
  ) as Record<string, string>;

  const platformTabs: { id: MediaPlatform; label: string; color: string; logo: string }[] = [
    { id: "youtube", label: "YouTube MV", color: "from-rose-400 to-red-500", logo: logoById.youtube },
    { id: "shorts", label: "Live Shorts", color: "from-pink-500 to-rose-500", logo: logoById.youtube },
    { id: "tiktok", label: "TikTok", color: "from-cyan-400 to-pink-500", logo: logoById.tiktok },
    { id: "instagram", label: "Instagram", color: "from-pink-400 to-amber-300", logo: logoById.instagram },
    { id: "weverse", label: "Weverse", color: "from-emerald-400 to-teal-500", logo: logoById.weverse },
  ];

  return (
    <div
      className={`glass-card relative w-full min-w-0 overflow-hidden rounded-[2rem] border-2 border-white/95 p-4 transition-all sm:rounded-[2.25rem] sm:p-6 ${
        fullscreen ? "fixed inset-4 z-50 flex flex-col justify-between bg-white/95" : ""
      }`}
    >
      {/* Top Gadget Bezel */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-yellow-300 text-white shadow ring-2 ring-white">
            <Tv className="h-4 w-4" />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-[#162442] sm:text-base">
              H2H AERO MEDIA DECK
            </p>
            <p className="font-mono text-[10px] font-semibold text-sky-600">
              LIVE YOUTUBE SHORTS · MULTI-PLATFORM VIEWER
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap gap-1.5">
            {platformTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPlatform(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  platform === tab.id
                    ? `bg-gradient-to-r ${tab.color} text-white shadow-sm ring-2 ring-white`
                    : "border border-white bg-white/80 text-slate-700 hover:bg-white"
                }`}
              >
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white p-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tab.logo} alt="" className="h-full w-full object-contain" />
                </span>
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? "Exit expanded player" : "Expand player"}
            className="glass-pill inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-700 hover:text-sky-600 cursor-pointer"
          >
            {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Screen Area */}
      <div className="relative overflow-hidden rounded-[1.5rem] border-4 border-white/90 bg-gradient-to-br from-sky-100 via-white to-yellow-50 shadow-inner sm:rounded-[1.75rem]">
        {platform === "youtube" && (
          <div>
            <div className="aspect-video w-full bg-slate-900">
              <iframe
                key={selectedAlbum.youtubeId}
                src={`https://www.youtube-nocookie.com/embed/${selectedAlbum.youtubeId}?rel=0`}
                title={selectedAlbum.youtubeTitle}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>

            {/* MV Selector Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white/85 px-4 py-3 backdrop-blur-sm">
              <div className="flex flex-wrap gap-1.5">
                {DISCOGRAPHY.map((album, idx) => (
                  <button
                    key={album.slug}
                    type="button"
                    onClick={() => setSelectedVideoIdx(idx)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                      idx === selectedVideoIdx
                        ? "glossy-lemon-btn"
                        : "border border-sky-100 bg-sky-50/70 text-slate-700 hover:bg-sky-100"
                    }`}
                  >
                    <Play className="h-3 w-3" />
                    {album.title}
                  </button>
                ))}
              </div>
              <a
                href={selectedAlbum.streamingLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-sky-600 hover:underline"
              >
                Open on YouTube <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        )}

        {platform === "shorts" && (
          <div className="p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-rose-500" />
                <p className="font-display text-base font-bold text-[#162442]">
                  Latest @hearts2hearts.official Shorts
                </p>
              </div>
              <Link
                href={activeShort?.videoId ? `/watch/shorts?v=${activeShort.videoId}` : "/watch/shorts"}
                className="glossy-pink-btn inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
              >
                <Play className="h-3 w-3 fill-white" />
                Open Heartflix Shorts
              </Link>
            </div>

            {activeShort?.videoId ? (
              <div className="grid items-center gap-5 md:grid-cols-12">
                <div className="mx-auto w-full max-w-[260px] md:col-span-5">
                  <div className="aspect-[9/16] w-full overflow-hidden rounded-2xl border-2 border-white bg-black shadow-lg">
                    <iframe
                      key={activeShort.videoId}
                      src={`https://www.youtube-nocookie.com/embed/${activeShort.videoId}?rel=0&playsinline=1`}
                      title={activeShort.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>

                <div className="space-y-3 md:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-rose-100 px-3 py-0.5 text-[11px] font-extrabold text-rose-700">
                      LIVE SHORT · {activeShort.publishedAt.slice(0, 10)}
                    </span>
                    {activeShort.viewCountText && (
                      <span className="font-mono text-xs font-bold text-slate-600">
                        {activeShort.viewCountText}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#162442]">
                    {activeShort.title}
                  </h3>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {liveShorts.slice(0, 6).map((sh, i) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => setActiveShortIdx(i)}
                        className={`flex flex-col rounded-2xl border p-2 text-left transition cursor-pointer ${
                          i === activeShortIdx
                            ? "border-rose-400 bg-rose-50/90 shadow-sm"
                            : "border-white bg-white/80 hover:bg-white"
                        }`}
                      >
                        <span className="text-[10px] font-extrabold text-rose-600">
                          {sh.publishedAt.slice(0, 10)}
                        </span>
                        <span className="mt-0.5 line-clamp-2 text-xs font-bold text-[#162442]">
                          {sh.title.replace(/#\S+/g, "").trim() || sh.title}
                        </span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link
                      href={`/watch/shorts?v=${activeShort.videoId}`}
                      className="glossy-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
                    >
                      Stream Fullscreen in Heartflix Shorts
                    </Link>
                    <a
                      href={activeShort.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-pill inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-bold text-sky-700"
                    >
                      Open on YouTube <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <p className="py-12 text-center text-sm text-slate-600">
                Loading live YouTube Shorts...
              </p>
            )}
          </div>
        )}

        {platform === "tiktok" && (
          <div className="flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-white bg-white p-3 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoById.tiktok} alt="TikTok official logo" className="h-full w-full object-contain" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#162442]">
              Official TikTok — @hearts2hearts
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-600">
              Watch Lemon Tang dance challenges, member transitions, and behind-the-scenes clips.
              Launch the official channel directly below.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href="https://www.tiktok.com/@hearts2hearts"
                target="_blank"
                rel="noopener noreferrer"
                className="glossy-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
              >
                Open @hearts2hearts on TikTok <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}

        {platform === "instagram" && (
          <div className="flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-white bg-white p-3 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoById.instagram} alt="Instagram official logo" className="h-full w-full object-contain" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#162442]">
              Official Instagram — @hearts2hearts
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-600">
              Browse official concept teasers, Okinawa Lemon Tang photo dumps, and comeback
              posters on Instagram.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href="https://www.instagram.com/hearts2hearts/"
                target="_blank"
                rel="noopener noreferrer"
                className="glossy-pink-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
              >
                Open @hearts2hearts on Instagram <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}

        {platform === "weverse" && (
          <div className="flex min-h-[320px] flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl border-2 border-white bg-white p-3 shadow-lg">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoById.weverse} alt="Weverse official logo" className="h-full w-full object-contain" />
            </div>
            <h3 className="font-display text-xl font-bold text-[#162442]">
              Weverse Community — Hearts2Hearts (S2U)
            </h3>
            <p className="mt-2 max-w-md text-sm text-slate-600">
              Connect with S2U worldwide, read official tour notices like HEARTS 2 HOUSE, and catch
              member posts &amp; lives directly inside Weverse.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href="https://weverse.io/hearts2hearts"
                target="_blank"
                rel="noopener noreferrer"
                className="glossy-lemon-btn inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold"
              >
                Enter Official Weverse <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
