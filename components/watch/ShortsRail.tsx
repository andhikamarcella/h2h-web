"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Play, Shuffle } from "lucide-react";
import type { WatchShort } from "@/lib/watch/catalog";
import {
  ensureYouTubeIframeAPI,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
import { HeartflixRibbon } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";

function cleanShortTitle(raw: string): string {
  const noTags = raw
    .replace(/#\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return noTags.length >= 2 ? noTags : raw;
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
    <section className="hf-rail-section relative">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-14">
        <Link
          href="/watch/shorts"
          className="group/title inline-flex items-baseline gap-2 text-[16px] font-semibold tracking-tight text-[#e5e5e5] transition hover:text-white sm:text-[18px] lg:text-[21px]"
        >
          <span>Fast Laughs · H2H Shorts</span>
          <span className="hidden items-center text-xs font-semibold text-[#54b9c5] opacity-0 transition-opacity duration-200 group-hover/title:opacity-100 md:inline-flex">
            Explore All <ChevronRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={launchRandomShort}
            className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/20"
          >
            <Shuffle className="h-3 w-3 text-[#e50914]" />
            Shuffle
          </button>
          <Link
            href="/watch/shorts"
            className="inline-flex items-center gap-0.5 text-xs font-medium text-neutral-400 transition hover:text-white md:hidden"
          >
            See All
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <div className="group/shorts relative mx-auto max-w-[1600px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label="Scroll H2H Shorts left"
          className={`absolute top-2 bottom-4 left-0 z-30 hidden w-12 items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollLeft
              ? "opacity-0 group-hover/shorts:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-8 w-8" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="flex gap-2 overflow-x-auto px-4 pt-2 pb-5 [scrollbar-width:none] sm:gap-2.5 sm:px-8 lg:px-14 [&::-webkit-scrollbar]:hidden"
        >
          {shorts.slice(0, 16).map((short: WatchShort, idx) => {
            const isRecent = idx < 3;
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
                className="group relative w-[126px] shrink-0 overflow-hidden rounded-[4px] bg-[#181818] transition-transform duration-200 hover:scale-[1.03] hover:ring-1 hover:ring-white/45 active:scale-[0.98] sm:w-[158px] lg:w-[178px]"
              >
                <div className="relative isolate aspect-[9/16] w-full overflow-hidden bg-black">
                  <img
                    src={short.thumbnailPortrait}
                    decoding="async"
                    onError={(e) => {
                      if (e.currentTarget.src !== short.thumbnailFallback) {
                        e.currentTarget.src = short.thumbnailFallback;
                      }
                    }}
                    alt={short.title}
                    loading="lazy"
                    className="relative z-0 h-full w-full object-cover"
                  />

                  {isActiveHover && (
                    <div
                      ref={previewHostRef}
                      className={`pointer-events-none absolute inset-0 z-0 h-full w-full scale-[1.03] transition-opacity duration-300 ${
                        isPlaying ? "opacity-100" : "opacity-0"
                      }`}
                      aria-hidden="true"
                    />
                  )}

                  <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/92 via-black/15 to-transparent" />

                  <div className="absolute top-2 right-2 left-2 z-20 flex items-center justify-between gap-1">
                    <HeartflixRibbon className="h-3.5 w-auto" />
                    {isRecent && (
                      <span className="rounded-xs bg-[#e50914] px-1.5 py-0.5 text-[8px] font-bold tracking-wider text-white uppercase">
                        NEW
                      </span>
                    )}
                  </div>

                  <span className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center opacity-0 transition duration-200 group-hover:opacity-100">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-black/75 text-white ring-1 ring-white/50">
                      <Play className="ml-0.5 h-4 w-4 fill-white" />
                    </span>
                  </span>

                  <div className="absolute inset-x-2 bottom-2 z-20">
                    <p className="line-clamp-2 text-[11px] leading-snug font-semibold text-white">
                      {displayTitle}
                    </p>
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
          className={`absolute top-2 right-0 bottom-4 z-30 hidden w-12 items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollRight
              ? "opacity-0 group-hover/shorts:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
}
