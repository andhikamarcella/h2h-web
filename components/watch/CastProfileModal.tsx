"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play, X } from "lucide-react";
import { getWatchCastMember } from "@/lib/watch/cast";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import { useWatch } from "./WatchContext";
import { HeartflixLogo } from "./HeartflixLogo";

export function CastProfileModal() {
  const { activeCastMemberId, closeCastModal, episodes } = useWatch();
  const [backdropIdx, setBackdropIdx] = useState(0);

  const member = activeCastMemberId
    ? getWatchCastMember(activeCastMemberId)
    : undefined;

  useEffect(() => {
    const t = window.setTimeout(() => setBackdropIdx(0), 0);
    return () => window.clearTimeout(t);
  }, [activeCastMemberId]);

  useEffect(() => {
    if (!member) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCastModal();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [member, closeCastModal]);

  const memberEpisodes = useMemo(() => {
    if (!member) return [];
    const nameLower = member.name.toLowerCase();
    const korLower = member.koreanName.toLowerCase();
    const matched = episodes.filter(
      (ep) =>
        (ep.members ?? []).some((m) => m.toLowerCase() === nameLower) ||
        ep.title.toLowerCase().includes(nameLower) ||
        ep.title.toLowerCase().includes(korLower),
    );
    return (matched.length > 0 ? matched : episodes).slice(0, 8);
  }, [member, episodes]);

  if (!member) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/82 px-3 py-4 backdrop-blur-sm sm:px-6 sm:py-10"
      onClick={closeCastModal}
      role="dialog"
      aria-modal="true"
      aria-label={`${member.name} cast profile`}
    >
      <div
        className="heartflix-pop-in relative w-full max-w-4xl overflow-hidden rounded-lg bg-[#181818] text-neutral-100 shadow-2xl ring-1 ring-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* High-contrast, large-touch X Close button for mobile & desktop */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            closeCastModal();
          }}
          className="absolute top-3 right-3 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-black/80 text-white ring-1 ring-white/30 backdrop-blur-sm touch-manipulation transition hover:bg-white hover:text-black active:scale-90 sm:top-4 sm:right-4"
          aria-label="Close cast profile"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Unique Member Solo Concept Backdrop Photo + Era Switcher */}
        <div className="relative h-60 w-full overflow-hidden bg-black sm:h-80">
          {(() => {
            const activeBg = member.eraBackdrops[backdropIdx] ?? {
              label: member.fandomGalleryLabel,
              url: member.fandomBackdropUrl,
            };
            return (
              <img
                key={activeBg.url}
                src={activeBg.url}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (e.currentTarget.src !== member.fandomPortraitUrl) {
                    e.currentTarget.src = member.fandomPortraitUrl;
                  } else if (e.currentTarget.src !== member.officialPortraitUrl) {
                    e.currentTarget.src = member.officialPortraitUrl;
                  }
                }}
                alt={`${activeBg.label} · ${member.name}`}
                className="h-full w-full object-cover object-[50%_20%] transition-all duration-500"
              />
            );
          })()}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/45 to-black/30" />

          {member.eraBackdrops.length > 1 && (
            <div className="absolute top-3 left-3 z-30 flex flex-wrap gap-1.5 sm:top-4 sm:left-4">
              {member.eraBackdrops.map((opt, idx) => (
                <button
                  key={opt.url}
                  type="button"
                  onClick={() => setBackdropIdx(idx)}
                  className={`rounded-xs px-2 py-1 text-[10px] font-semibold tracking-wide backdrop-blur-sm transition cursor-pointer ${
                    idx === backdropIdx
                      ? "bg-[#e50914] text-white shadow"
                      : "bg-black/65 text-neutral-200 hover:bg-black/90"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Overlapping Member Portrait + Netflix Bold Cast Identity */}
        <div className="relative -mt-20 px-5 pb-7 sm:-mt-24 sm:px-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
            <div className="relative h-36 w-28 shrink-0 overflow-hidden rounded-md bg-black shadow-2xl ring-2 ring-white/25 sm:h-44 sm:w-36">
              <img
                src={member.fandomPortraitUrl}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  if (e.currentTarget.src !== member.portraitUrl) {
                    e.currentTarget.src = member.portraitUrl;
                  }
                }}
                alt={member.name}
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex items-center gap-2">
                <HeartflixLogo className="h-4 w-auto" />
                <span className="text-[11px] font-bold tracking-[0.26em] text-neutral-300 uppercase">
                  CAST PROFILE
                </span>
              </div>

              <h2 className="mt-1.5 flex flex-wrap items-center gap-2.5 text-3xl font-bold tracking-tight text-white sm:text-5xl">
                <span>{member.name}</span>
                <span className="text-2xl sm:text-4xl" aria-label={member.emojiLabel}>
                  {member.emoji}
                </span>
              </h2>
              <p className="mt-1 text-sm font-medium text-neutral-300">
                {member.birthName} · {member.koreanName} ({member.birthNameKo})
              </p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {member.positions.map((pos) => (
                  <span
                    key={pos}
                    className="rounded-xs border border-white/25 bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white"
                  >
                    {pos}
                  </span>
                ))}
                <span className="rounded-xs border border-[#e50914]/60 bg-[#e50914]/15 px-2 py-0.5 text-[11px] font-semibold text-neutral-100">
                  MBTI: {member.mbti}
                </span>
              </div>
            </div>
          </div>

          {/* Netflix Two-Column Metadata & Bio */}
          <div className="mt-6 grid gap-6 border-b border-white/10 pb-6 md:grid-cols-3">
            <div className="space-y-3 md:col-span-2">
              <p className="text-sm leading-relaxed text-neutral-200">
                {member.bio}
              </p>
              <ul className="space-y-1.5 text-xs text-neutral-300">
                {member.verifiedFacts.map((fact) => (
                  <li key={fact} className="flex gap-2">
                    <span className="text-[#e50914]">•</span>
                    <span>{fact}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 text-xs text-neutral-400">
              <p>
                <span className="text-neutral-500">Birthday: </span>
                <span className="text-neutral-200">{member.birthday}</span>
              </p>
              <p>
                <span className="text-neutral-500">Nationality: </span>
                <span className="text-neutral-200">{member.nationality}</span>
              </p>
              <p>
                <span className="text-neutral-500">Hometown: </span>
                <span className="text-neutral-200">{member.hometown}</span>
              </p>
              <p>
                <span className="text-neutral-500">Member Emoji: </span>
                <span className="text-neutral-200">
                  {member.emoji} {member.emojiLabel}
                </span>
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/members/${member.slug}`}
                  onClick={closeCastModal}
                  className="inline-flex items-center gap-1 font-medium text-white hover:underline"
                >
                  Full H2H Photobook <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={member.fandomWikiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-neutral-400 hover:text-white"
                >
                  Fandom Wiki <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Episodes Featuring Member */}
          <div className="mt-6">
            <h3 className="text-base font-bold text-white">
              Episodes Featuring {member.name}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {memberEpisodes.map((ep) => (
                <Link
                  key={ep.videoId}
                  href={`/watch/player/${ep.videoId}`}
                  onClick={() => {
                    triggerMobilePlayFullscreen();
                    closeCastModal();
                  }}
                  className="group overflow-hidden rounded border border-white/10 bg-[#222222] transition hover:border-white/35"
                >
                  <div className="relative aspect-video w-full bg-black">
                    <img
                      src={ep.thumbnailFallback}
                      alt={ep.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black">
                        <Play className="ml-0.5 h-4 w-4 fill-black" />
                      </span>
                    </span>
                    <span className="absolute right-1.5 bottom-1.5 rounded-xs bg-black/80 px-1 py-0.5 text-[10px] font-medium text-neutral-200 tabular-nums">
                      {ep.duration}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <p className="text-[10px] font-semibold text-neutral-400">
                      {ep.seriesTitle}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs font-medium text-white">
                      {ep.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
