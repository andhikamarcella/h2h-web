"use client";

import React from "react";
import { Check } from "lucide-react";
import { SUBTITLE_LANG_OPTIONS } from "./useNetflixCaptions";

interface NetflixSubtitleOverlayProps {
  lines: string[];
  className?: string;
  size?: "compact" | "small" | "medium" | "large";
}

export function NetflixSubtitleOverlay({
  lines,
  className = "",
  size = "medium",
}: NetflixSubtitleOverlayProps) {
  if (lines.length === 0) return null;

  const sizeClass =
    size === "compact"
      ? "text-xs sm:text-sm leading-tight"
      : size === "small"
        ? "text-sm sm:text-base lg:text-lg leading-snug"
        : size === "large"
          ? "text-xl sm:text-2xl lg:text-3xl leading-snug"
          : "text-base sm:text-xl lg:text-2xl leading-snug";

  return (
    <div
      className={`pointer-events-none flex flex-col items-center text-center ${className}`}
      style={{
        fontFamily:
          'var(--font-netflix-sans), "Netflix Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
      }}
      aria-live="polite"
    >
      {lines.map((lineText, idx) => (
        <p
          key={`${idx}-${lineText.slice(0, 24)}`}
          className={`max-w-[92%] whitespace-pre-line rounded-[3px] bg-black/45 px-2 py-0.5 font-semibold tracking-[0.005em] text-white ${sizeClass}`}
          style={{
            textShadow:
              "0 2px 5px rgba(0,0,0,0.98), 0 0 14px rgba(0,0,0,0.95), -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000",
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
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className={`z-50 w-52 overflow-hidden rounded-md border border-white/15 bg-[#181818] py-1.5 shadow-2xl ${className}`}
      role="menu"
      aria-label="Subtitle language selector"
    >
      <div className="border-b border-white/10 px-3 pb-1.5 text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
        Subtitles · Netflix Sans
      </div>
      <div className="max-h-56 overflow-y-auto py-1">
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
