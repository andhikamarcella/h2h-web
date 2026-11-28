import React from "react";
import type { MemberProfile } from "@/lib/data/members";

interface MemberPortraitArtworkProps {
  member: MemberProfile;
  compact?: boolean;
  className?: string;
}

export function MemberPortraitArtwork({
  member,
  compact = false,
  className = "",
}: MemberPortraitArtworkProps) {
  return (
    <div
      className={`holo-foil relative overflow-hidden rounded-[1.75rem] border-2 border-white/95 bg-gradient-to-br ${member.gradientClass} shadow-lg ${
        compact ? "aspect-[4/5] p-3.5" : "aspect-[3/4] p-5"
      } ${className}`}
    >
      {/* Scrapbook grid texture */}
      <div className="scrapbook-grid pointer-events-none absolute inset-0 opacity-60" />

      {/* Glossy Aero Top Highlight */}
      <div className="pointer-events-none absolute inset-x-3 top-2 h-1/3 rounded-t-[1.25rem] bg-gradient-to-b from-white/70 to-transparent" />

      {/* Floating decorative circles */}
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full opacity-45 blur-md"
        style={{ backgroundColor: member.accentHex }}
      />
      <div className="pointer-events-none absolute -bottom-8 -left-6 h-32 w-32 rounded-full bg-white/60 blur-md" />

      {/* Content */}
      <div className="relative z-10 flex h-full flex-col justify-between">
        {/* Top Metadata Strip */}
        <div className="flex items-center justify-between gap-2">
          <span className="glass-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-[#162442]">
            H2H · {member.mbti}
          </span>
          <span className="glass-pill rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#162442]">
            {member.birthMonthDay}
          </span>
        </div>

        {/* Center Collectible Emblem */}
        <div className="my-auto flex flex-col items-center text-center">
          <div
            className={`relative flex items-center justify-center rounded-full border-4 border-white/95 bg-white/75 shadow-xl backdrop-blur-md ${
              compact ? "h-20 w-20 text-4xl" : "h-28 w-28 text-5xl sm:h-32 sm:w-32 sm:text-6xl"
            }`}
          >
            <span role="img" aria-label={member.emojiLabel}>
              {member.emoji}
            </span>
            <span
              className="absolute -bottom-1.5 right-0 rounded-full border-2 border-white px-2 py-0.5 text-[10px] font-extrabold text-white shadow"
              style={{ backgroundColor: member.accentHex }}
            >
              S2U
            </span>
          </div>

          <p
            className={`font-display mt-3 font-bold tracking-tight text-[#162442] ${
              compact ? "text-xl" : "text-2xl sm:text-3xl"
            }`}
          >
            {member.name}
          </p>
          <p className="text-xs font-bold tracking-widest text-slate-600">
            {member.koreanName} · {member.birthName}
          </p>
        </div>

        {/* Bottom Photobook Stamp */}
        <div className="flex items-center justify-between rounded-2xl border border-white/90 bg-white/70 px-3 py-1.5 backdrop-blur-sm">
          <span className="truncate text-[10px] font-bold tracking-wide text-slate-700 uppercase">
            {member.positions[0]}
          </span>
          <span className="text-[10px] font-semibold text-sky-700">Photobook Emblem</span>
        </div>
      </div>
    </div>
  );
}
