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
  const [visibleCount, setVisibleCount] = useState(36);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoverPlayingId, setHoverPlayingId] = useState<string | null>(null);
  const previewHostRef = useRef<HTMLDivElement | null>(null);
  const hoverPlayerRef = useRef<YTPlayerInstance | null>(null);
  const hoverTimerRef = useRef<number | null>(null);
  const touchHoldRef = useRef<{ timer: number | null; x: number; y: number }>({
    timer: null,
    x: 0,
    y: 0,
  });

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 12);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 12);

    // Seamless progressive append so ALL YouTube Shorts load smoothly without caps
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 750) {
      setVisibleCount((prev) =>
        prev < shorts.length ? Math.min(shorts.length, prev + 48) : prev,
      );
    }
  }, [shorts.length]);

  useEffect(() => {
    const t = window.setTimeout(updateScrollState, 60);
    window.addEventListener("resize", updateScrollState);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", updateScrollState);
    };
  }, [updateScrollState, shorts.length, visibleCount]);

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
                }, 360);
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
    if (dir === "right") {
      setVisibleCount((prev) =>
        prev < shorts.length ? Math.min(shorts.length, prev + 48) : prev,
      );
    }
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

  const cancelTouchHold = () => {
    if (touchHoldRef.current.timer !== null) {
      window.clearTimeout(touchHoldRef.current.timer);
      touchHoldRef.current.timer = null;
    }
  };

  if (shorts.length === 0) return null;

  const displayedShorts = shorts.slice(0, visibleCount);

  return (
    <section className="hf-rail-section relative">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 sm:px-8 lg:px-14">
        <Link
          href="/watch/shorts"
          className="group/title inline-flex items-baseline gap-2 text-[16px] font-semibold tracking-tight text-[#e5e5e5] transition hover:text-white sm:text-[18px] lg:text-[21px]"
        >
          <span>
            Fast Laughs · H2H Shorts ({shorts.length.toLocaleString()})
          </span>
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
            All ({shorts.length})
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
          onScroll={updateScrollState}
          className="flex gap-2 overflow-x-auto px-4 pt-2 pb-5 [scrollbar-width:none] sm:gap-2.5 sm:px-8 lg:px-14 [&::-webkit-scrollbar]:hidden"
        >
          {displayedShorts.map((short: WatchShort, idx) => {
            const isRecent = idx < 5;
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
                  }, 380);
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
                onTouchStart={(e) => {
                  const touch = e.touches[0];
                  if (!touch) return;
                  cancelTouchHold();
                  touchHoldRef.current.x = touch.clientX;
                  touchHoldRef.current.y = touch.clientY;
                  touchHoldRef.current.timer = window.setTimeout(() => {
                    setActivePreviewId(`short-${short.videoId}`);
                    setHoveredId(short.videoId);
                  }, 260);
                }}
                onTouchMove={(e) => {
                  const touch = e.touches[0];
                  if (!touch) return;
                  if (
                    Math.abs(touch.clientX - touchHoldRef.current.x) > 8 ||
                    Math.abs(touch.clientY - touchHoldRef.current.y) > 8
                  ) {
                    cancelTouchHold();
                  }
                }}
                onTouchEnd={cancelTouchHold}
                onTouchCancel={cancelTouchHold}
                className="hf-short-card group relative w-[126px] shrink-0 overflow-hidden rounded-[4px] bg-[#181818] transition-transform duration-200 hover:scale-[1.03] hover:ring-1 hover:ring-white/45 active:scale-[0.98] sm:w-[158px] lg:w-[178px]"
              >
                <div className="relative isolate aspect-[9/16] w-full overflow-hidden bg-black">
                  <img
                    src={short.thumbnailPortrait}
                    decoding="async"
                    draggable={false}
                    onError={(e) => {
                      if (e.currentTarget.src !== short.thumbnailFallback) {
                        e.currentTarget.src = short.thumbnailFallback;
                      }
                    }}
                    alt={short.title}
                    loading="lazy"
                    className="pointer-events-none relative z-0 h-full w-full object-cover select-none"
                  />

                  {isActiveHover && (
                    <div
                      ref={previewHostRef}
                      className={`pointer-events-none absolute inset-0 z-0 h-full w-full transition-opacity duration-300 ${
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

          {visibleCount < shorts.length && (
            <button
              type="button"
              onClick={() => setVisibleCount(shorts.length)}
              className="flex w-[126px] shrink-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-[4px] border border-white/15 bg-[#1b1b1b] p-3 text-center transition hover:border-white/40 hover:bg-[#242424] sm:w-[158px] lg:w-[178px]"
            >
              <span className="text-lg font-bold text-[#e50914]">
                +{(shorts.length - visibleCount).toLocaleString()}
              </span>
              <span className="text-xs font-semibold text-white">
                Load All Shorts
              </span>
              <span className="text-[10px] text-neutral-400">
                Total {shorts.length.toLocaleString()} clips
              </span>
            </button>
          )}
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
