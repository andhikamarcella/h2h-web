"use client";

import React from "react";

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
