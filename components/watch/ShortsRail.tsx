"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Flame, Play, Shuffle } from "lucide-react";
import type { WatchShort } from "@/lib/watch/catalog";
import { getWatchCastMember } from "@/lib/watch/cast";
import {
  ensureYouTubeIframeAPI,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
import { useWatch } from "./WatchContext";

function cleanShortTitle(raw: string): string {
  const noTags = raw
    .replace(/#\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return noTags.length >= 2 ? noTags : raw;
}

function isRecentShort(publishedAt?: string): boolean {
  if (!publishedAt) return false;
  const diffDays = (Date.now() - Date.parse(publishedAt)) / 86400000;
  return !Number.isNaN(diffDays) && diffDays <= 5;
}

export function ShortsRail() {
  const { shorts, setActivePreviewId } = useWatch();
  const router = useRouter();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoverPlayingId, setHoverPlayingId] = useState<string | null>(null);
  const previewHostRef = useRef<HTMLDivElement | null>(null);
  const hoverPlayerRef = useRef<YTPlayerInstance | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  const updateScrollButtons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 12);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 12);
  }, []);

  useEffect(() => {
    const t = window.setTimeout(updateScrollButtons, 60);
    window.addEventListener("resize", updateScrollButtons);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [updateScrollButtons, shorts.length]);

  useEffect(() => {
    if (!hoveredId) {
      if (hoverPlayerRef.current) {
        try {
          hoverPlayerRef.current.destroy();
        } catch {
          // Ignore destroy error.
        }
        hoverPlayerRef.current = null;
      }
      const t = window.setTimeout(() => setHoverPlayingId(null), 0);
      return () => window.clearTimeout(t);
    }

    let cancelled = false;
    const host = previewHostRef.current;
    if (!host) return;

    const node = document.createElement("div");
    node.className = "h-full w-full";
    host.replaceChildren(node);
    const origin = typeof window !== "undefined" ? window.location.origin : "";

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(node, {
          videoId: hoveredId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            loop: 1,
            playlist: hoveredId,
            enablejsapi: 1,
            origin,
          },
          events: {
            onReady: (evt) => {
              if (cancelled) {
                evt.target.destroy();
                return;
              }
              hoverPlayerRef.current = evt.target;
              evt.target.mute();
              evt.target.playVideo();
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                window.setTimeout(() => {
                  if (!cancelled) setHoverPlayingId(hoveredId);
                }, 380);
              }
            },
          },
        });
        hoverPlayerRef.current = player;
      })
      .catch(() => {
        setHoverPlayingId(null);
      });

    return () => {
      cancelled = true;
      if (hoverPlayerRef.current) {
        try {
          hoverPlayerRef.current.destroy();
        } catch {
          // Ignore destroy error.
        }
        hoverPlayerRef.current = null;
      }
      host.replaceChildren();
    };
  }, [hoveredId]);

  const scrollByDirection = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(280, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  const launchRandomShort = () => {
    if (shorts.length === 0) return;
    const pick = shorts[Math.floor(Math.random() * shorts.length)];
    router.push(`/watch/shorts?v=${pick.videoId}`);
  };

  if (shorts.length === 0) return null;

  return (
    <section className="relative py-2">
      <div className="mx-auto flex max-w-[1520px] flex-wrap items-center justify-between gap-3 px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-[#e5e5e5] sm:text-lg">
            <span className="inline-flex h-5 items-center rounded-xs bg-[#e50914] px-1.5 text-[10px] font-black tracking-wider text-white uppercase">
              SHORTS
            </span>
            H2H Shorts · Fast Clips
          </h2>
          <span className="text-[11px] font-medium text-neutral-400">
            Live from @hearts2hearts.official ({shorts.length} clips)
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={launchRandomShort}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white transition hover:border-white/50 hover:bg-white/20"
          >
            <Shuffle className="h-3 w-3 text-[#e50914]" />
            Shuffle Short
          </button>
          <Link
            href="/watch/shorts"
            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-300 transition hover:text-white"
          >
            Open Shorts Feed <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="group/shorts relative mx-auto max-w-[1520px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label="Scroll H2H Shorts left"
          className={`absolute top-3 bottom-6 left-0 z-30 hidden w-11 items-center justify-center bg-[#141414]/80 text-white transition-opacity duration-200 hover:bg-[#141414]/95 md:flex ${
            canScrollLeft
              ? "opacity-85 group-hover/shorts:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="flex gap-2.5 overflow-x-auto px-4 pt-3 pb-6 [scrollbar-width:none] sm:gap-3.5 sm:px-8 lg:px-12 [&::-webkit-scrollbar]:hidden"
        >
          {shorts.slice(0, 24).map((short: WatchShort, idx) => {
            const isRecent = idx < 3 || isRecentShort(short.publishedAt);
            const isActiveHover = hoveredId === short.videoId;
            const isPlaying = hoverPlayingId === short.videoId;
            const displayTitle = cleanShortTitle(short.title);

            return (
              <Link
                key={short.videoId}
                href={`/watch/shorts?v=${short.videoId}`}
                onMouseEnter={() => {
                  if (typeof window !== "undefined" && window.innerWidth < 1024) {
                    return;
                  }
                  if (hoverTimerRef.current) {
                    window.clearTimeout(hoverTimerRef.current);
                  }
                  hoverTimerRef.current = window.setTimeout(() => {
                    setActivePreviewId(`short-${short.videoId}`);
                    setHoveredId(short.videoId);
                  }, 420);
                }}
                onMouseLeave={() => {
                  if (hoverTimerRef.current) {
                    window.clearTimeout(hoverTimerRef.current);
                  }
                  if (hoveredId === short.videoId) {
                    setHoveredId(null);
                    setActivePreviewId(null);
                  }
                }}
                className="group relative w-[152px] shrink-0 overflow-hidden rounded-[6px] bg-[#1a1a1a] ring-1 ring-white/15 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-[0_16px_36px_rgba(0,0,0,0.85)] hover:ring-white/60 active:scale-[0.98] sm:w-[178px] lg:w-[196px]"
              >
                <div className="relative aspect-[9/16] w-full overflow-hidden bg-black">
                  <img
                    src={short.thumbnailPortrait}
                    onError={(e) => {
                      if (e.currentTarget.src !== short.thumbnailFallback) {
                        e.currentTarget.src = short.thumbnailFallback;
                      }
                    }}
                    alt={short.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  {isActiveHover && (
                    <div
                      ref={previewHostRef}
                      className={`pointer-events-none absolute inset-0 h-full w-full scale-[1.03] transition-opacity duration-300 ${
                        isPlaying ? "opacity-100" : "opacity-0"
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/95 via-black/20 to-black/35" />

                  {/* Top Netflix Shorts Crest + New Pill + Views */}
                  <div className="absolute top-2 right-2 left-2 flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1">
                      <span className="flex h-5 w-5 items-center justify-center rounded-xs bg-[#e50914] text-[10px] font-black text-white shadow">
                        H
                      </span>
                      {isRecent && (
                        <span className="inline-flex items-center gap-0.5 rounded-xs bg-[#e50914]/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-white uppercase">
                          <Flame className="h-2.5 w-2.5" />
                          NEW
                        </span>
                      )}
                    </div>
                    {short.viewCountText && (
                      <span className="rounded-xs bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold text-neutral-200 backdrop-blur-xs">
                        {short.viewCountText.replace(" views", "")}
                      </span>
                    )}
                  </div>

                  {/* Center Hover Play Icon */}
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition duration-200 group-hover:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/45 backdrop-blur-sm">
                      <Play className="ml-0.5 h-5 w-5 fill-white" />
                    </span>
                  </span>

                  {/* Bottom Info */}
                  <div className="absolute inset-x-2.5 bottom-2.5">
                    {short.members.length > 0 && (
                      <div className="mb-1 flex flex-wrap gap-1">
                        {short.members.slice(0, 3).map((mName) => {
                          const cast = getWatchCastMember(mName);
                          return (
                            <span
                              key={mName}
                              className="inline-flex items-center gap-0.5 rounded-xs bg-black/65 px-1.5 py-0.5 text-[9px] font-bold text-neutral-100 backdrop-blur-xs"
                            >
                              {cast?.emoji} {mName}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <p className="line-clamp-2 text-xs leading-snug font-bold text-white drop-shadow">
                      {displayTitle}
                    </p>
                    {short.publishedAt && (
                      <p className="mt-0.5 text-[9px] font-medium text-neutral-400">
                        {short.publishedAt.slice(0, 10)}
                      </p>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => scrollByDirection("right")}
          aria-label="Scroll H2H Shorts right"
          className={`absolute top-3 right-0 bottom-6 z-30 hidden w-11 items-center justify-center bg-[#141414]/80 text-white transition-opacity duration-200 hover:bg-[#141414]/95 md:flex ${
            canScrollRight
              ? "opacity-85 group-hover/shorts:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-7 w-7" />
        </button>
      </div>
    </section>
  );
}
