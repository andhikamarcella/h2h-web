"use client";

import React from "react";
import { Check } from "lucide-react";
import { SUBTITLE_LANG_OPTIONS } from "./useNetflixCaptions";
import type { SubtitleStyleMode } from "./WatchContext";
import { useWatch } from "./WatchContext";

export const H2H_SUBTITLE_LOGO_SRC = "/images/heartsflix/h2h-subtitle-logo.png";

/**
 * Playful sky-blue H2H PNG badge tilted slightly right in the corner of every video.
 * Always pointer-events-none so it never interferes with player controls or taps.
 */
export function H2HVideoCornerBadge({
  compact = false,
  className = "top-3 right-3 sm:top-4 sm:right-5",
}: {
  compact?: boolean;
  className?: string;
}) {
  const { settings } = useWatch();
  if (!settings.showVideoLogo) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-[18] select-none transition-all duration-200 ${className}`}
    >
      <img
        src={H2H_SUBTITLE_LOGO_SRC}
        alt=""
        draggable={false}
        className={`rotate-[11deg] opacity-90 drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)] ${
          compact ? "h-5 w-auto sm:h-6" : "h-7 w-auto sm:h-9 lg:h-10"
        }`}
      />
    </div>
  );
}

interface NetflixSubtitleOverlayProps {
  lines: string[];
  className?: string;
  size?: "compact" | "small" | "medium" | "large";
  /** Optional explicit override (defaults to user's saved settings.subtitleStyle) */
  styleMode?: SubtitleStyleMode;
}

export function NetflixSubtitleOverlay({
  lines,
  className = "",
  size = "medium",
  styleMode,
}: NetflixSubtitleOverlayProps) {
  const { settings } = useWatch();
  if (lines.length === 0) return null;

  const activeStyle: SubtitleStyleMode = styleMode ?? settings.subtitleStyle ?? "shadow";
  const isCompact = size === "compact";

  const sizeClass =
    size === "compact"
      ? "text-[11px] sm:text-xs leading-[1.3]"
      : size === "small"
        ? "text-sm sm:text-base lg:text-lg leading-[1.34]"
        : size === "large"
          ? "text-xl sm:text-2xl lg:text-[30px] leading-[1.3]"
          : "text-base sm:text-xl lg:text-2xl leading-[1.32]";

  // Special H2H Edition: Crisp White Box + Black Ink + Bitblast Serif Regular + Tilted Sky-Blue H2H PNG Logo!
  if (activeStyle === "h2h-special") {
    const joinedText = lines.join("\n");
    return (
      <div
        className={`pointer-events-none flex flex-col items-center text-center ${className}`}
        aria-live="polite"
      >
        <div
          className={`relative inline-flex max-w-[88%] items-center justify-center bg-white text-[#111111] shadow-[0_8px_28px_rgba(0,0,0,0.52)] ring-1 ring-[#a3daff]/90 ${
            isCompact
              ? "rounded-[8px] px-3 py-1 pr-4"
              : "rounded-[10px] px-4 py-1.5 pr-6 sm:rounded-[12px] sm:px-6 sm:py-2 sm:pr-8"
          }`}
        >
          <p
            className={`hf-sub-bitblast whitespace-pre-line tracking-[0.018em] text-[#111111] ${sizeClass}`}
          >
            {joinedText}
          </p>
          <img
            src={H2H_SUBTITLE_LOGO_SRC}
            alt=""
            aria-hidden="true"
            draggable={false}
            className={`pointer-events-none absolute rotate-[13deg] drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)] ${
              isCompact
                ? "-top-2 -right-2 h-4.5 w-auto"
                : "-top-3 -right-3 h-6 w-auto sm:-top-3.5 sm:-right-3.5 sm:h-7 lg:h-8"
            }`}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`pointer-events-none flex flex-col items-center gap-1 text-center ${className}`}
      aria-live="polite"
    >
      {lines.map((lineText, idx) => (
        <p
          key={`${idx}-${lineText.slice(0, 24)}`}
          className={`max-w-[92%] whitespace-pre-line font-semibold tracking-[0.005em] text-white ${sizeClass} ${
            activeStyle === "box"
              ? "rounded-[4px] bg-black/82 px-3 py-1 shadow-lg"
              : isCompact
                ? "rounded-[3px] bg-black/45 px-2 py-0.5"
                : "px-2 py-0.5"
          }`}
          style={{
            textShadow:
              activeStyle === "outline"
                ? "-1.5px -1.5px 0 #000, 1.5px -1.5px 0 #000, -1.5px 1.5px 0 #000, 1.5px 1.5px 0 #000, 0 2px 6px rgba(0,0,0,0.9)"
                : activeStyle === "box"
                  ? "0 1px 3px rgba(0,0,0,0.85)"
                  : "0 2px 5px rgba(0,0,0,0.98), 0 0 14px rgba(0,0,0,0.95), -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
          }}
        >
          {lineText}
        </p>
      ))}
    </div>
  );
}

interface NetflixQuickCaptionMenuProps {
  value: string;
  effectiveLang: string;
  onSelect: (code: string) => void;
  className?: string;
}

export function NetflixQuickCaptionMenu({
  value,
  effectiveLang,
  onSelect,
  className = "",
}: NetflixQuickCaptionMenuProps) {
  const { settings, updateSettings } = useWatch();
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`z-50 w-56 overflow-hidden rounded-[4px] border border-white/15 bg-[#181818] py-1.5 shadow-2xl ${className}`}
      role="menu"
      aria-label="Subtitle language selector"
    >
      <div className="border-b border-white/10 px-3 pb-1.5 text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
        Subtitles
      </div>
      {/* Quick toggle to H2H Special Bitblast Serif White Box */}
      <div className="border-b border-white/10 px-2.5 py-2">
        <button
          type="button"
          onClick={() =>
            updateSettings({
              subtitleStyle:
                settings.subtitleStyle === "h2h-special" ? "shadow" : "h2h-special",
            })
          }
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] px-2 py-1.5 text-left text-[11px] font-bold transition ${
            settings.subtitleStyle === "h2h-special"
              ? "bg-white text-[#111111]"
              : "bg-white/10 text-white hover:bg-white/20"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <img
              src={H2H_SUBTITLE_LOGO_SRC}
              alt=""
              className="h-3.5 w-auto rotate-[10deg]"
            />
            <span className="hf-sub-bitblast">H2H Special</span>
          </span>
          {settings.subtitleStyle === "h2h-special" && (
            <Check className="h-3.5 w-3.5 text-[#e50914]" />
          )}
        </button>
      </div>
      <div className="max-h-52 overflow-y-auto overscroll-contain py-1">
        <button
          type="button"
          onClick={() => onSelect("auto")}
          className={`flex w-full cursor-pointer items-center justify-between px-3 py-1.5 text-left text-xs transition hover:bg-white/10 ${
            value === "auto" ? "font-semibold text-white" : "text-neutral-300"
          }`}
        >
          <span>Auto ({effectiveLang.toUpperCase()})</span>
          {value === "auto" && <Check className="h-3.5 w-3.5 text-[#e50914]" />}
        </button>
        <button
          type="button"
          onClick={() => onSelect("off")}
          className={`flex w-full cursor-pointer items-center justify-between px-3 py-1.5 text-left text-xs transition hover:bg-white/10 ${
            value === "off" ? "font-semibold text-white" : "text-neutral-300"
          }`}
        >
          <span>Off</span>
          {value === "off" && <Check className="h-3.5 w-3.5 text-[#e50914]" />}
        </button>
        {SUBTITLE_LANG_OPTIONS.map((opt) => (
          <button
            key={opt.code}
            type="button"
            onClick={() => onSelect(opt.code)}
            className={`flex w-full cursor-pointer items-center justify-between px-3 py-1.5 text-left text-xs transition hover:bg-white/10 ${
              value === opt.code
                ? "font-semibold text-white"
                : "text-neutral-300"
            }`}
          >
            <span className="truncate">{opt.label}</span>
            {value === opt.code && (
              <Check className="h-3.5 w-3.5 text-[#e50914]" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
