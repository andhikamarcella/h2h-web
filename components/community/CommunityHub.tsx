"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Bell,
  ExternalLink,
  Flame,
  Heart,
  Play,
  Radio,
  RefreshCw,
  Sparkles,
  Video,
} from "lucide-react";
import type { LiveUpdateItem } from "@/app/api/updates/route";

interface UpdatesResponse {
  fetchedAt: string;
  feedStatus: "live" | "fallback";
  liveItems: LiveUpdateItem[];
  liveShorts?: LiveUpdateItem[];
  archiveItems: LiveUpdateItem[];
  note: string;
}

export function CommunityHub() {
  const [data, setData] = useState<UpdatesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadUpdates = useCallback(async (forceRefresh = false) => {
    try {
      setError(null);
      if (forceRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await fetch(`/api/updates${forceRefresh ? "?refresh=1" : ""}`, {
        cache: forceRefresh ? "no-store" : "default",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as UpdatesResponse;
      setData(json);
    } catch {
      setError("Could not reach the live updates endpoint. Showing official links below.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch("/api/updates");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as UpdatesResponse;
        if (active) setData(json);
      } catch {
        if (active) {
          setError("Could not reach the live updates endpoint. Showing official links below.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void init();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-10">
      {/* Weverse Banner */}
      <section className="glass-card relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-emerald-100/80 via-white/90 to-sky-100/90 p-6 sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-extrabold text-emerald-800">
              <Heart className="h-3.5 w-3.5 fill-emerald-500 text-emerald-600" />
              OFFICIAL FAN COMMUNITY · WEVERSE
            </span>
            <h2 className="font-display mt-3 text-3xl font-bold text-[#162442]">
              Hearts2Hearts × S2U on Weverse
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Join the official Weverse community for verified tour notices (including HEARTS 2
              HOUSE), comeback announcements, public media drops, and S2U fan posts. H2H Universe
              never scrapes private or authenticated Weverse content.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://weverse.io/hearts2hearts"
              target="_blank"
              rel="noopener noreferrer"
              className="glossy-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold"
            >
              Open Official Weverse <ExternalLink className="h-4 w-4" />
            </a>
            <a
              href="https://hearts2heartsofficial.jp/"
              target="_blank"
              rel="noopener noreferrer"
              className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-[#162442]"
            >
              Japan Official Site <ExternalLink className="h-4 w-4 text-sky-500" />
            </a>
          </div>
        </div>
      </section>

      {/* Live YouTube Feed Section */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-rose-500" />
              <h2 className="font-display text-2xl font-bold text-[#162442]">
                Live Official Channel Feed (@hearts2hearts.official)
              </h2>
            </div>
            <p className="text-xs text-slate-600">
              Fetched from the official public YouTube Atom feed and cached for fast loading.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadUpdates(true)}
            disabled={refreshing}
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-sky-500 ${refreshing ? "animate-spin" : ""}`} />
            {refreshing ? "Refreshing..." : "Refresh Feed"}
          </button>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="glass-card h-64 animate-pulse rounded-[1.75rem] p-4"
              >
                <div className="h-32 rounded-2xl bg-sky-100/80" />
                <div className="mt-3 h-4 w-3/4 rounded bg-sky-100" />
                <div className="mt-2 h-3 w-1/2 rounded bg-sky-50" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="glass-card rounded-[2rem] p-8 text-center text-sm text-slate-700">
            <p>{error}</p>
          </div>
        ) : data && data.liveItems.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {data.liveItems.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card group flex flex-col justify-between rounded-[1.75rem] p-3.5 transition hover:-translate-y-1"
              >
                <div>
                  {item.thumbnailUrl && (
                    <div className="relative aspect-video overflow-hidden rounded-2xl border border-white bg-slate-900">
                      <Image
                        src={item.thumbnailUrl}
                        alt={item.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 25vw"
                        className="object-cover transition duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-700">
                      <Video className="h-3 w-3" /> {item.sourceKind}
                    </span>
                    <span className="font-mono text-[10px] font-semibold text-slate-500">
                      {item.publishedAt.slice(0, 10)}
                    </span>
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-sm font-bold text-[#162442] group-hover:text-sky-600">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-sky-600">
                  Watch on YouTube <ExternalLink className="h-3 w-3" />
                </p>
              </a>
            ))}
          </div>
        ) : (
          <div className="glass-card rounded-[2rem] p-8 text-center">
            <Bell className="mx-auto h-8 w-8 text-sky-500" />
            <p className="font-display mt-2 text-lg font-bold text-[#162442]">
              Live RSS feed temporarily unavailable
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Visit{" "}
              <a
                href="https://www.youtube.com/@hearts2hearts.official"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-sky-600 underline"
              >
                @hearts2hearts.official on YouTube
              </a>{" "}
              directly for the latest uploads.
            </p>
          </div>
        )}

        {data?.note && (
          <p className="rounded-2xl border border-white bg-white/75 px-4 py-2.5 text-xs text-slate-600">
            <strong>Transparency Note:</strong> {data.note}
          </p>
        )}
      </section>

      {/* Live YouTube Shorts Section (Up to date from @hearts2hearts.official) */}
      {data && data.liveShorts && data.liveShorts.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-rose-500" />
                <h2 className="font-display text-2xl font-bold text-[#162442]">
                  Live Official YouTube Shorts
                </h2>
              </div>
              <p className="text-xs text-slate-600">
                Real-time vertical Shorts from @hearts2hearts.official — watch on YouTube or inside Heartflix Shorts.
              </p>
            </div>

            <Link
              href="/watch/shorts"
              className="glossy-pink-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
              Watch All in Heartflix Shorts
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {data.liveShorts.slice(0, 12).map((short) => {
              const fallbackThumb = short.videoId
                ? `https://i.ytimg.com/vi/${short.videoId}/hqdefault.jpg`
                : short.thumbnailUrl;
              const watchHref = short.videoId
                ? `/watch/shorts?v=${short.videoId}`
                : "/watch/shorts";

              return (
                <div
                  key={short.id}
                  className="glass-card group flex flex-col justify-between overflow-hidden rounded-[1.5rem] p-2.5 transition hover:-translate-y-1"
                >
                  <Link
                    href={watchHref}
                    className="relative block aspect-[9/16] overflow-hidden rounded-2xl border border-white bg-slate-950"
                  >
                    {short.thumbnailUrl && (
                      <img
                        src={short.thumbnailUrl}
                        onError={(e) => {
                          if (fallbackThumb && e.currentTarget.src !== fallbackThumb) {
                            e.currentTarget.src = fallbackThumb;
                          }
                        }}
                        alt={short.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-black/30" />
                    <div className="absolute top-2 right-2 left-2 flex items-center justify-between gap-1">
                      <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[9px] font-extrabold text-white">
                        SHORT
                      </span>
                      {short.viewCountText && (
                        <span className="rounded-full bg-black/65 px-2 py-0.5 text-[9px] font-bold text-white backdrop-blur-xs">
                          {short.viewCountText.replace(" views", "")}
                        </span>
                      )}
                    </div>
                    <span className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-rose-600 shadow-lg">
                        <Play className="ml-0.5 h-4 w-4 fill-rose-600" />
                      </span>
                    </span>
                    <div className="absolute inset-x-2 bottom-2">
                      <p className="line-clamp-2 text-[11px] leading-snug font-bold text-white">
                        {short.title.replace(/#\S+/g, "").trim() || short.title}
                      </p>
                      <p className="mt-0.5 font-mono text-[9px] font-semibold text-sky-200">
                        {short.publishedAt.slice(0, 10)}
                      </p>
                    </div>
                  </Link>

                  <a
                    href={short.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center justify-center gap-1 rounded-full py-1 text-[10px] font-bold text-sky-700 hover:bg-sky-50"
                  >
                    YouTube <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Verified Official Milestone Archive */}
      {data && (
        <section className="space-y-4">
          <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[#162442]">
            <Sparkles className="h-5 w-5 text-amber-500" />
            Verified Official Announcements &amp; Milestones
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {data.archiveItems.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-card group flex flex-col justify-between rounded-[1.75rem] p-5 transition hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-sky-100 px-3 py-0.5 text-[10px] font-extrabold text-sky-800">
                      {item.sourceKind} · {item.category}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {item.publishedAt.slice(0, 10)}
                    </span>
                  </div>
                  <h3 className="font-display mt-2 text-lg font-bold text-[#162442] group-hover:text-sky-600">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.summary}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-sky-600">
                  Source: {item.sourceName} <ExternalLink className="h-3 w-3" />
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
