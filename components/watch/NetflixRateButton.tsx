"use client";

import React, { useEffect, useRef, useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import type { RatingSummary, RatingValue } from "@/lib/watch/ratings-types";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useRatings } from "./RatingsContext";
import { useWatch } from "./WatchContext";

/** Authentic Netflix Double-Thumbs-Up icon ("Love this!" / "Sangat Suka!") */
export function DoubleThumbsUpIcon({
  className = "h-4 w-4",
  filled = false,
}: {
  className?: string;
  filled?: boolean;
}) {
  return (
    <span className={`relative inline-flex items-center justify-center ${className}`}>
      <ThumbsUp
        className={`h-[82%] w-[82%] -translate-x-[16%] translate-y-[4%] ${
          filled ? "fill-current" : ""
        }`}
      />
      <ThumbsUp
        className={`absolute h-[82%] w-[82%] translate-x-[24%] -translate-y-[8%] ${
          filled ? "fill-current" : ""
        }`}
      />
    </span>
  );
}

interface NetflixRateButtonProps {
  /** DB key: "video:<id>", "series:<slug>", or "collection:<slug>" */
  targetKey: string;
  /** "circle" matches Netflix card/hero/player icon buttons; "pill" shows text label */
  variant?: "circle" | "pill";
  /** Popover direction */
  align?: "center" | "left" | "right";
  direction?: "up" | "down";
  /** Notify parent (e.g. NetflixPlayer HUD) when 3-way rating pill opens/closes */
  onOpenChange?: (open: boolean) => void;
  /** Optional custom size class for circle variant */
  sizeClassName?: string;
}

export function NetflixRateButton({
  targetKey,
  variant = "circle",
  align = "center",
  direction = "up",
  onOpenChange,
  sizeClassName = "h-8 w-8",
}: NetflixRateButtonProps) {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const { getMyVote, rateTarget } = useRatings();

  const currentVote = getMyVote(targetKey);
  const [open, setOpen] = useState(false);
  const [popAnim, setPopAnim] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const setOpenSafe = (next: boolean) => {
    setOpen(next);
    onOpenChange?.(next);
  };

  const cancelScheduledClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
        onOpenChange?.(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [open, onOpenChange]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  const handleSelect = (val: RatingValue, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    void rateTarget(targetKey, val);
    setPopAnim(true);
    window.setTimeout(() => setPopAnim(false), 260);
    cancelScheduledClose();
    setOpenSafe(false);
  };

  const activeLabel =
    currentVote === "love"
      ? isId
        ? "Sangat Suka!"
        : "Loved"
      : currentVote === "like"
        ? isId
          ? "Disukai"
          : "Liked"
        : currentVote === "dislike"
          ? isId
            ? "Tidak Suka"
            : "Not for me"
          : isId
            ? "Beri Nilai"
            : "Rate";

  const alignClass =
    align === "left"
      ? "left-0"
      : align === "right"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";
  const dirClass = direction === "down" ? "top-full mt-2" : "bottom-full mb-2";

  return (
    <div
      ref={wrapRef}
      data-hf-hud-menu="true"
      className="relative inline-flex items-center"
      onMouseEnter={() => {
        if (typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches) {
          cancelScheduledClose();
          setOpenSafe(true);
        }
      }}
      onMouseLeave={() => {
        if (typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches) {
          cancelScheduledClose();
          closeTimerRef.current = window.setTimeout(() => {
            setOpenSafe(false);
          }, 220);
        }
      }}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          cancelScheduledClose();
          setOpenSafe(!open);
        }}
        aria-label={activeLabel}
        aria-expanded={open}
        title={activeLabel}
        className={
          variant === "pill"
            ? `inline-flex cursor-pointer items-center gap-2 rounded border px-4 py-2.5 text-xs font-semibold transition active:scale-95 sm:text-sm ${
                currentVote === "love"
                  ? "border-[#e50914] bg-[#e50914]/20 text-white"
                  : currentVote === "like"
                    ? "border-emerald-400/70 bg-emerald-500/20 text-emerald-200"
                    : currentVote === "dislike"
                      ? "border-neutral-400/60 bg-white/15 text-neutral-200"
                      : "border-white/35 bg-black/45 text-white hover:border-white hover:bg-white/15"
              } ${popAnim ? "scale-105" : ""}`
            : `flex ${sizeClassName} cursor-pointer items-center justify-center rounded-full border transition active:scale-90 ${
                currentVote === "love"
                  ? "border-[#e50914] bg-[#e50914] text-white shadow-[0_0_12px_rgba(229,9,20,0.6)]"
                  : currentVote === "like"
                    ? "border-white bg-white text-black"
                    : currentVote === "dislike"
                      ? "border-neutral-300 bg-neutral-700 text-white"
                      : "border-white/45 bg-black/50 text-neutral-200 hover:border-white hover:text-white"
              } ${popAnim ? "scale-110" : ""}`
        }
      >
        {currentVote === "love" ? (
          <DoubleThumbsUpIcon className="h-4 w-4" filled />
        ) : currentVote === "dislike" ? (
          <ThumbsDown className="h-4 w-4 fill-current" />
        ) : (
          <ThumbsUp
            className={`h-4 w-4 ${currentVote === "like" ? "fill-current" : ""}`}
          />
        )}
        {variant === "pill" && <span>{activeLabel}</span>}
      </button>

      {/* Authentic Netflix 3-Way Floating Rating Pill */}
      {open && (
        <div
          data-hf-hud-menu="true"
          role="menu"
          aria-label={isId ? "Pilih penilaian" : "Choose rating"}
          className={`absolute ${alignClass} ${dirClass} z-[90] flex items-center gap-1.5 rounded-full border border-white/25 bg-[#202020]/98 px-2.5 py-1.5 shadow-[0_12px_36px_rgba(0,0,0,0.85)] backdrop-blur-md`}
        >
          {/* 1. Dislike (Tidak Suka) */}
          <button
            type="button"
            role="menuitemradio"
            aria-checked={currentVote === "dislike"}
            onClick={(e) => handleSelect("dislike", e)}
            title={isId ? "Tidak Suka" : "Not for me"}
            aria-label={isId ? "Tidak Suka" : "Not for me"}
            className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition hover:scale-115 active:scale-95 ${
              currentVote === "dislike"
                ? "border-white bg-white text-black"
                : "border-white/25 bg-white/5 text-neutral-200 hover:border-white hover:bg-white/20 hover:text-white"
            }`}
          >
            <ThumbsDown
              className={`h-4 w-4 ${currentVote === "dislike" ? "fill-current" : ""}`}
            />
            <span className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-white px-2 py-0.5 text-[10px] font-bold text-black shadow group-hover:block">
              {isId ? "Tidak Suka" : "Not for me"}
            </span>
          </button>

          {/* 2. Like (Suka) */}
          <button
            type="button"
            role="menuitemradio"
            aria-checked={currentVote === "like"}
            onClick={(e) => handleSelect("like", e)}
            title={isId ? "Suka" : "I like this"}
            aria-label={isId ? "Suka" : "I like this"}
            className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition hover:scale-115 active:scale-95 ${
              currentVote === "like"
                ? "border-emerald-400 bg-emerald-400 text-black"
                : "border-white/25 bg-white/5 text-neutral-200 hover:border-white hover:bg-white/20 hover:text-white"
            }`}
          >
            <ThumbsUp
              className={`h-4 w-4 ${currentVote === "like" ? "fill-current" : ""}`}
            />
            <span className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-white px-2 py-0.5 text-[10px] font-bold text-black shadow group-hover:block">
              {isId ? "Suka" : "I like this"}
            </span>
          </button>

          {/* 3. Double Like (Sangat Suka!) */}
          <button
            type="button"
            role="menuitemradio"
            aria-checked={currentVote === "love"}
            onClick={(e) => handleSelect("love", e)}
            title={isId ? "Sangat Suka!" : "Love this!"}
            aria-label={isId ? "Sangat Suka!" : "Love this!"}
            className={`group relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition hover:scale-115 active:scale-95 ${
              currentVote === "love"
                ? "border-[#e50914] bg-[#e50914] text-white shadow-[0_0_12px_rgba(229,9,20,0.75)]"
                : "border-white/25 bg-white/5 text-neutral-200 hover:border-[#e50914] hover:bg-[#e50914]/30 hover:text-white"
            }`}
          >
            <DoubleThumbsUpIcon
              className="h-4 w-4"
              filled={currentVote === "love"}
            />
            <span className="pointer-events-none absolute -top-8 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-[#e50914] px-2 py-0.5 text-[10px] font-bold text-white shadow group-hover:block">
              {isId ? "Sangat Suka!" : "Love this!"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

/** Compact Netflix-style Match % + live global vote breakdown badge */
export function RatingScoreBadge({
  summary,
  compact = false,
}: {
  summary: RatingSummary;
  compact?: boolean;
}) {
  const { resolvedLanguage } = useAppState();
  const { settings } = useWatch();
  const isId = resolvedLanguage === "id";

  if (!settings.showMatchScores) return null;

  if (summary.total === 0 || summary.matchPercent === null) {
    if (compact) return null;
    return (
      <span className="inline-flex items-center gap-1 rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-neutral-400">
        {isId ? "Belum ada nilai" : "No ratings yet"}
      </span>
    );
  }

  const pctColor =
    summary.matchPercent >= 75
      ? "text-[#46d369]"
      : summary.matchPercent >= 50
        ? "text-amber-300"
        : "text-rose-400";

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${pctColor}`}>
        <span>
          {summary.matchPercent}% {isId ? "Cocok" : "Match"}
        </span>
        <span className="text-neutral-400 font-normal">({summary.total})</span>
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5 rounded bg-black/55 px-2.5 py-0.5 text-[11px] ring-1 ring-white/15">
      <span className={`font-bold ${pctColor}`}>
        {summary.matchPercent}% {isId ? "Cocok" : "Match"}
      </span>
      {summary.score5 !== null && (
        <span className="font-semibold text-amber-300">★ {summary.score5.toFixed(1)}</span>
      )}
      <span className="text-neutral-400 tabular-nums">
        · 👍👍 {summary.love} · 👍 {summary.like}
        {summary.dislike > 0 ? ` · 👎 ${summary.dislike}` : ""}
      </span>
    </span>
  );
}
