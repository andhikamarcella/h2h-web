"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useWatch } from "./WatchContext";

export function CastRail() {
  const { openCastModal } = useWatch();
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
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
    <section className="hf-rail-section relative">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-14">
        <h2 className="text-[16px] font-semibold tracking-tight text-[#e5e5e5] sm:text-[18px] lg:text-[21px]">
          {isId ? "Pemeran Hearts2Hearts" : "Starring Hearts2Hearts"}
        </h2>
      </div>

      <div className="group/cast relative mx-auto max-w-[1600px]">
        <button
          type="button"
          onClick={() => scrollByDirection("left")}
          aria-label="Scroll Starring Hearts2Hearts left"
          className={`absolute top-2 bottom-4 left-0 z-30 hidden w-12 items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollLeft
              ? "opacity-0 group-hover/cast:opacity-100"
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
          {WATCH_CAST_MEMBERS.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => openCastModal(member.id)}
              className="group relative w-[124px] shrink-0 cursor-pointer overflow-hidden rounded-[4px] bg-[#181818] text-left transition-transform duration-200 hover:scale-[1.03] hover:ring-1 hover:ring-white/45 active:scale-[0.98] sm:w-[152px] lg:w-[164px]"
            >
              <div className="hf-skeleton relative aspect-[3/4] w-full overflow-hidden bg-[#181818]">
                <img
                  src={member.fandomPortraitUrl}
                  referrerPolicy="no-referrer"
                  decoding="async"
                  draggable={false}
                  onLoad={(e) =>
                    e.currentTarget.parentElement?.classList.remove("hf-skeleton")
                  }
                  onError={(e) => {
                    if (e.currentTarget.src !== member.portraitUrl) {
                      e.currentTarget.src = member.portraitUrl;
                    } else {
                      e.currentTarget.parentElement?.classList.remove("hf-skeleton");
                    }
                  }}
                  alt={`${member.name} ${member.emoji}`}
                  loading="lazy"
                  className="pointer-events-none h-full w-full object-cover object-top select-none"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/92 via-black/15 to-transparent" />

                <span
                  className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-xs"
                  aria-label={member.emojiLabel}
                >
                  {member.emoji}
                </span>

                <div className="absolute inset-x-2 bottom-2">
                  <p className="text-xs font-bold tracking-tight text-white uppercase sm:text-sm">
                    {member.name}
                  </p>
                  <p className="mt-0.5 truncate text-[10px] font-medium text-neutral-300">
                    {member.positions[0]}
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
          className={`absolute top-2 right-0 bottom-4 z-30 hidden w-12 items-center justify-center bg-[#141414]/75 text-white transition-opacity duration-200 hover:bg-[#141414]/90 md:flex ${
            canScrollRight
              ? "opacity-0 group-hover/cast:opacity-100"
              : "pointer-events-none opacity-0"
          }`}
        >
          <ChevronRight className="h-8 w-8" />
        </button>
      </div>
    </section>
  );
}
