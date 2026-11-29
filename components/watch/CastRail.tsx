"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";
import { useWatch } from "./WatchContext";

export function CastRail() {
  const { openCastModal } = useWatch();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 12);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 12);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(updateScrollButtons, 50);
    window.addEventListener("resize", updateScrollButtons);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [updateScrollButtons]);

  const scrollByDirection = (dir: "left" | "right") => {
    const el = scrollerRef.current;
    if (!el) return;
    const distance = Math.max(260, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: dir === "left" ? -distance : distance,
      behavior: "smooth",
    });
  };

  return (
    <section className="relative py-2">
      <div className="mx-auto flex max-w-[1520px] items-baseline justify-between gap-4 px-4 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <h2 className="text-base font-bold tracking-tight text-[#e5e5e5] sm:text-lg">
            Starring Hearts2Hearts
          </h2>
          <span className="text-[11px] font-medium text-neutral-400">
            Select a cast member for background &amp; episodes
          </span>
        </div>
      </div>

      <div className="group/cast relative mx-auto max-w-[1520px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label="Scroll Starring Hearts2Hearts left"
          className={`absolute top-2 bottom-4 left-0 z-30 hidden w-10 items-center justify-center bg-[#141414]/80 text-white transition-opacity duration-200 hover:bg-[#141414]/95 md:flex ${
            canScrollLeft
              ? "opacity-85 group-hover/cast:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateScrollButtons}
          className="flex gap-2.5 overflow-x-auto px-4 pt-3 pb-6 [scrollbar-width:none] sm:gap-3 sm:px-8 lg:px-12 [&::-webkit-scrollbar]:hidden"
        >
          {WATCH_CAST_MEMBERS.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => openCastModal(member.id)}
              className="group relative w-[142px] shrink-0 overflow-hidden rounded-[4px] bg-[#1a1a1a] text-left ring-1 ring-white/15 transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.04] hover:ring-white/50 active:scale-[0.98] sm:w-[164px]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-black">
                <img
                  src={member.fandomPortraitUrl}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    if (e.currentTarget.src !== member.portraitUrl) {
                      e.currentTarget.src = member.portraitUrl;
                    }
                  }}
                  alt={`${member.name} ${member.emoji}`}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/25 to-transparent" />

                <span
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-sm ring-1 ring-white/20 backdrop-blur-xs"
                  aria-label={member.emojiLabel}
                >
                  {member.emoji}
                </span>

                <div className="absolute inset-x-2.5 bottom-2.5">
                  <p className="text-sm font-bold tracking-tight text-white uppercase sm:text-base">
                    {member.name}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] font-medium text-neutral-300">
                    {member.positions.slice(0, 2).join(" · ")}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollByDirection("right")}
          aria-label="Scroll Starring Hearts2Hearts right"
          className={`absolute top-2 right-0 bottom-4 z-30 hidden w-10 items-center justify-center bg-[#141414]/80 text-white transition-opacity duration-200 hover:bg-[#141414]/95 md:flex ${
            canScrollRight
              ? "opacity-85 group-hover/cast:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-7 w-7" />
        </button>
      </div>
    </section>
  );
}
