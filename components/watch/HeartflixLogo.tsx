import React, { useId } from "react";

/**
 * Pure lossless vector HEARTFLIX wordmark SVG.
 * Renders crisp 4K/Retina-ready Netflix condensed geometry with the iconic
 * concave upward bottom arc so it never blurs at any resolution or animation scale.
 */
export function HeartflixLogo({
  className = "h-6 w-auto",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `hf-wordmark-arc-${uid}`;
  const gradId = `hf-wordmark-fill-${uid}`;

  return (
    <svg
      viewBox="0 0 336 78"
      className={`${className.includes("hidden") ? "" : "inline-block"} shrink-0 select-none ${className}`}
      role="img"
      aria-label="HEARTFLIX"
      fill="none"
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M 0,0 H 336 V 76 Q 168,62 0,76 Z" />
        </clipPath>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff1925" />
          <stop offset="55%" stopColor="#e50914" />
          <stop offset="100%" stopColor="#c40610" />
        </linearGradient>
      </defs>

      <g clipPath={`url(#${clipId})`} fill={`url(#${gradId})`}>
        {/* H */}
        <path d="M4 4 H13.5 V34 H26.5 V4 H36 V78 H26.5 V43 H13.5 V78 H4 Z" />
        {/* E */}
        <path d="M44 4 H72 V14 H53.5 V34 H68.5 V43 H53.5 V65 H72 V78 H44 Z" />
        {/* A */}
        <path
          fillRule="evenodd"
          d="M94 4 H104 L118 78 H108 L104.2 57 H93.8 L90 78 H80 Z M99 18 L95 48 H103 Z"
        />
        {/* R */}
        <path
          fillRule="evenodd"
          d="M126 4 H146.5 C154 4 158 9.5 158 18.5 V26.5 C158 34.5 154.5 39.5 148 41.5 L159 78 H148.5 L138.5 43 H135.5 V78 H126 Z M135.5 13.5 V34 H145 C148 34 149 32 149 27 V20.5 C149 15.5 148 13.5 145 13.5 Z"
        />
        {/* T */}
        <path d="M164 4 H198 V14 H185.8 V78 H176.2 V14 H164 Z" />
        {/* F */}
        <path d="M205 4 H233 V14 H214.5 V34 H229.5 V43 H214.5 V78 H205 Z" />
        {/* L */}
        <path d="M241 4 H250.5 V65 H268 V78 H241 Z" />
        {/* I */}
        <path d="M276 4 H286 V78 H276 Z" />
        {/* X */}
        <path d="M295 4 H305.5 L313 31 L320.5 4 H331 L318.2 39.5 L332 78 H321.5 L313 48.5 L304.5 78 H294 L307.8 39.5 Z" />
      </g>
    </svg>
  );
}

/**
 * Pure lossless vector 3D folded crimson 'H' Ribbon monogram (like Netflix's 'N' ribbon).
 */
export function HeartflixRibbon({
  className = "h-7 w-auto",
}: {
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const leftId = `hf-rib-l-${uid}`;
  const midId = `hf-rib-m-${uid}`;
  const rightId = `hf-rib-r-${uid}`;

  return (
    <svg
      viewBox="0 0 100 116"
      className={`inline-block shrink-0 select-none ${className}`}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id={leftId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d90712" />
          <stop offset="50%" stopColor="#b20710" />
          <stop offset="100%" stopColor="#85040b" />
        </linearGradient>
        <linearGradient id={midId} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#ff2935" />
          <stop offset="50%" stopColor="#e50914" />
          <stop offset="100%" stopColor="#c40610" />
        </linearGradient>
        <linearGradient id={rightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff2e39" />
          <stop offset="48%" stopColor="#e50914" />
          <stop offset="100%" stopColor="#9b050d" />
        </linearGradient>
      </defs>
      {/* Left pillar */}
      <polygon points="14,6 37,6 37,110 14,106" fill={`url(#${leftId})`} />
      {/* Subtle inner fold shadow */}
      <polygon points="37,46 47,46 37,72" fill="#000000" opacity="0.34" />
      {/* Center folded ribbon bridge */}
      <polygon points="37,46 63,46 63,70 37,70" fill={`url(#${midId})`} />
      {/* Right fold shadow */}
      <polygon points="63,46 53,70 63,70" fill="#000000" opacity="0.34" />
      {/* Right pillar */}
      <polygon points="63,6 86,6 86,106 63,110" fill={`url(#${rightId})`} />
    </svg>
  );
}
