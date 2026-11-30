import React from "react";
import Image from "next/image";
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
      className={`holo-foil relative overflow-visible rounded-[1.75rem] border-2 border-white/95 bg-gradient-to-br ${member.gradientClass} shadow-lg ${
        compact ? "p-2.5" : "p-3.5 sm:p-4"
      } ${className}`}
    >
      {/* Top Metadata Strip */}
      <div className="mb-2 flex items-center justify-between gap-1.5">
        <span className="glass-pill rounded-full px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#162442]">
          {member.mbti}
        </span>
        <span className="glass-pill rounded-full px-2 py-0.5 font-mono text-[9px] font-bold text-[#162442]">
          {member.birthMonthDay}
        </span>
      </div>

      {/* Member Portrait Frame with Colored Borderline + Small Emoji on Bottom-Right Border */}
      <div
        className="relative aspect-[3/4] w-full rounded-[1.35rem] border-[3px] bg-white/80 p-0.5 shadow-md"
        style={{ borderColor: member.accentHex }}
      >
        <div className="relative h-full w-full overflow-hidden rounded-[1.1rem] bg-white/60">
          <Image
            src={member.portraitUrl}
            alt={`${member.name} (${member.koreanName}) profile photo`}
            fill
            unoptimized
            referrerPolicy="no-referrer"
            sizes={compact ? "(max-width: 768px) 45vw, 15vw" : "(max-width: 768px) 90vw, 28vw"}
            className="object-cover object-top transition duration-500 group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-slate-950/35 to-transparent" />
        </div>

        {/* Small Representative Emoji Badge Seated on Bottom-Right Border */}
        <span
          role="img"
          aria-label={member.emojiLabel}
          title={`${member.name} · ${member.emojiLabel}`}
          className={`animate-badge-pop absolute -right-2 -bottom-2 z-20 flex items-center justify-center rounded-full border-2 bg-white shadow-md ${
            compact ? "h-7 w-7 text-sm" : "h-9 w-9 text-lg"
          }`}
          style={{ borderColor: member.accentHex }}
        >
          {member.emoji}
        </span>
      </div>

      {/* Name Footer */}
      <div className="mt-2.5 flex items-center justify-between gap-1 px-0.5">
        <div className="min-w-0">
          <p
            className={`font-display truncate font-bold tracking-tight text-[#162442] ${
              compact ? "text-sm sm:text-base" : "text-xl sm:text-2xl"
            }`}
          >
            {member.name}
          </p>
          {!compact && (
            <p className="truncate text-[11px] font-semibold text-slate-600">
              {member.koreanName} · {member.birthName}
            </p>
          )}
        </div>
        <span className="shrink-0 rounded-full border border-white/90 bg-white/80 px-2 py-0.5 text-[9px] font-extrabold text-sky-700">
          {compact ? member.koreanName : member.positions[0]}
        </span>
      </div>
    </div>
  );
}
