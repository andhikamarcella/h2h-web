"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Calendar,
  Disc3,
  ExternalLink,
  Heart,
  MapPin,
  Maximize2,
  MessageCircleHeart,
  Sparkles,
  UserCheck,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { MemberProfile } from "@/lib/data/members";
import { MEMBERS } from "@/lib/data/members";
import { MemberPortraitArtwork } from "@/components/members/MemberPortraitArtwork";
import { useAppState } from "@/components/providers/AppStateProvider";

export function MemberDetailClient({ member }: { member: MemberProfile }) {
  const { favoriteMembers, toggleFavoriteMember, resolvedLanguage, t } = useAppState();
  const isFav = favoriteMembers.includes(member.id);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxMode, setLightboxMode] = useState<"portrait" | "backdrop">("portrait");
  const [activeBackdropIdx, setActiveBackdropIdx] = useState(0);
  const [zoom, setZoom] = useState(1);

  const activeBackdrop =
    member.eraBackdrops[activeBackdropIdx] ?? {
      label: member.backdropLabel,
      url: member.backdropUrl,
    };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-12 sm:space-y-10 sm:px-6 sm:pt-8">
      {/* Top Breadcrumb */}
      <div className="animate-fade-up flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/members"
          className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-sky-500" />
          {t.members.backToMembers}
        </Link>

        <button
          type="button"
          onClick={() => toggleFavoriteMember(member.id)}
          className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
            isFav ? "glossy-pink-btn" : "glass-pill text-[#162442] hover:bg-white"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isFav ? "fill-white text-white" : "text-pink-500"}`} />
          {isFav ? t.members.savedMember : t.members.saveMember}
        </button>
      </div>

      {/* Main Photobook Hero with Unique Member Concept Backdrop Banner */}
      <div className="glass-card animate-fade-up relative overflow-hidden rounded-[2rem] shadow-xl sm:rounded-[2.5rem]">
        {/* Unique Wide Concept Backdrop Banner per Member */}
        <div className="relative h-56 w-full overflow-hidden bg-slate-900 sm:h-72 lg:h-80">
          <Image
            key={activeBackdrop.url}
            src={activeBackdrop.url}
            alt={`${member.name} · ${activeBackdrop.label}`}
            fill
            unoptimized
            referrerPolicy="no-referrer"
            sizes="(max-width: 1280px) 100vw, 1200px"
            className="object-cover object-[50%_22%] transition-all duration-500"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white via-white/30 to-slate-950/35" />

          {/* Interactive Era Backdrop Switcher Pills + View Backdrop Lightbox */}
          <div className="absolute right-4 bottom-4 left-4 z-20 flex flex-wrap items-center justify-between gap-2 sm:right-8 sm:left-8">
            <div className="flex flex-wrap items-center gap-1.5">
              {member.eraBackdrops.map((opt, idx) => (
                <button
                  key={opt.url}
                  type="button"
                  onClick={() => setActiveBackdropIdx(idx)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer backdrop-blur-md ${
                    idx === activeBackdropIdx
                      ? "bg-[#162442] text-white shadow-sm ring-1 ring-white"
                      : "bg-white/80 text-[#162442] hover:bg-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                setLightboxMode("backdrop");
                setZoom(1);
                setLightboxOpen(true);
              }}
              className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold text-[#162442] transition hover:bg-white cursor-pointer"
            >
              <Maximize2 className="h-3 w-3 text-sky-500" />
              Backdrop HD
            </button>
          </div>
        </div>

        <div className="relative z-10 grid items-center gap-7 p-5 pt-2 sm:p-10 sm:pt-4 lg:grid-cols-12 lg:gap-10">
          {/* Clickable Photobook Portrait -> Opens Fullscreen Popup */}
          <div className="mx-auto -mt-12 w-full max-w-[270px] sm:-mt-16 sm:max-w-[330px] lg:col-span-5 lg:max-w-sm">
            <button
              type="button"
              onClick={() => {
                setLightboxMode("portrait");
                setZoom(1);
                setLightboxOpen(true);
              }}
              aria-label={`Open full photobook portrait of ${member.name}`}
              className="group relative block w-full text-left cursor-zoom-in"
            >
              <MemberPortraitArtwork member={member} />
              <span className="glass-pill pointer-events-none absolute top-12 left-5 z-20 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold text-[#162442] opacity-90 transition group-hover:scale-105 group-hover:bg-white">
                <Maximize2 className="h-3 w-3 text-sky-500" />
                {t.members.viewFullPhoto}
              </span>
            </button>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-extrabold ${member.badgeClass}`}
                >
                  {member.emoji} {member.colorName}
                </span>
                <span className="glass-pill rounded-full px-3 py-1 font-mono text-xs font-bold text-[#162442]">
                  MBTI: {member.mbti}
                </span>
              </div>

              <h1 className="font-display mt-3 text-4xl font-bold text-[#162442] sm:text-6xl">
                {member.name}{" "}
                <span className="text-2xl font-semibold text-slate-500 sm:text-3xl">
                  ({member.koreanName})
                </span>
              </h1>
              <p className="mt-1 text-base font-semibold text-sky-700">
                {member.birthName} · {member.birthNameKo}
              </p>
            </div>

            <p className="text-base leading-relaxed text-slate-700">
              {resolvedLanguage === "id" ? member.bioId : member.bio}
            </p>

            {/* Quick Fact Pills */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white bg-white/80 p-3.5 shadow-xs">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-sky-600 uppercase">
                  <Calendar className="h-3.5 w-3.5" /> {t.members.birthday}
                </p>
                <p className="mt-1 text-sm font-bold text-[#162442]">{member.birthday}</p>
              </div>
              <div className="rounded-2xl border border-white bg-white/80 p-3.5 shadow-xs">
                <p className="flex items-center gap-1.5 text-[11px] font-extrabold text-sky-600 uppercase">
                  <MapPin className="h-3.5 w-3.5" /> {t.members.hometown}
                </p>
                <p className="mt-1 text-sm font-bold text-[#162442]">
                  {member.hometown} ({member.nationality})
                </p>
              </div>
            </div>

            {/* Positions */}
            <div>
              <p className="mb-2 text-xs font-extrabold tracking-wider text-slate-500 uppercase">
                {t.members.positions}
              </p>
              <div className="flex flex-wrap gap-2">
                {member.positions.map((pos) => (
                  <span
                    key={pos}
                    className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-bold text-[#162442]"
                  >
                    {pos}
                  </span>
                ))}
              </div>
            </div>

            {/* AI Companion CTA */}
            <div className="rounded-[1.75rem] border-2 border-white bg-gradient-to-r from-sky-100/90 via-yellow-50/90 to-pink-100/90 p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-pink-700 uppercase">
                    <Sparkles className="h-3.5 w-3.5" />
                    Fictional AI Companion
                  </p>
                  <p className="font-display text-xl font-bold text-[#162442]">
                    {member.aiCompanion.title}
                  </p>
                  <p className="text-xs text-slate-600">{member.aiCompanion.tagline}</p>
                </div>
                <Link
                  href={`/ai?companion=${member.id}`}
                  className="glossy-pink-btn inline-flex items-center gap-2 rounded-full px-5 py-3 text-xs font-bold"
                >
                  <MessageCircleHeart className="h-4 w-4" />
                  {t.members.chatWith} {member.name} AI
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Verified Facts, Trivia & Featured Music */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass-card rounded-[2rem] p-6">
          <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#162442]">
            <UserCheck className="h-5 w-5 text-sky-500" />
            {t.members.verifiedFacts}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            {member.verifiedFacts.map((fact) => (
              <li
                key={fact}
                className="rounded-2xl border border-white bg-white/75 px-3.5 py-2.5 leading-relaxed"
              >
                {fact}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card rounded-[2rem] p-6">
          <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#162442]">
            <Sparkles className="h-5 w-5 text-amber-500" />
            {t.members.trivia}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
            {member.trivia.map((item) => (
              <li
                key={item}
                className="rounded-2xl border border-white bg-white/75 px-3.5 py-2.5 leading-relaxed"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-card flex flex-col justify-between rounded-[2rem] p-6">
          <div>
            <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[#162442]">
              <Disc3 className="h-5 w-5 text-pink-500" />
              {t.members.featuredTracks}
            </h2>
            <div className="mt-4 space-y-3">
              {member.featuredSongs.map((song) => (
                <Link
                  key={song.title}
                  href={`/music/${song.slug}`}
                  className="block rounded-2xl border border-white bg-white/80 p-3.5 transition hover:bg-white"
                >
                  <p className="font-bold text-[#162442]">{song.title}</p>
                  <p className="text-xs text-slate-600">{song.note}</p>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-6 border-t border-white/80 pt-4">
            <p className="text-[11px] font-extrabold text-slate-500 uppercase">
              {t.members.officialSources}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {member.officialSources.map((src) => (
                <a
                  key={src.url}
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold text-sky-700"
                >
                  {src.label} <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Switcher to Other Members */}
      <div className="glass-card rounded-[2rem] p-6">
        <p className="mb-4 text-xs font-extrabold tracking-widest text-sky-600 uppercase">
          {t.members.exploreOthers}
        </p>
        <div className="flex flex-wrap gap-2.5">
          {MEMBERS.map((m) => (
            <Link
              key={m.id}
              href={`/members/${m.slug}`}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                m.id === member.id
                  ? "glossy-btn text-white"
                  : "glass-pill text-[#162442] hover:bg-white"
              }`}
            >
              <span>{m.emoji}</span>
              {m.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Fullscreen Photobook Lightbox Popup */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${member.name} full photobook photo`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[2rem] border-2 border-white bg-white/95 p-4 shadow-2xl sm:p-6"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full border-2 bg-white text-lg shadow-xs"
                  style={{ borderColor: member.accentHex }}
                >
                  {member.emoji}
                </span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#162442]">
                    {member.name} ({member.koreanName})
                  </h3>
                  <p className="text-xs font-semibold text-slate-500">
                    {lightboxMode === "backdrop"
                      ? `${activeBackdrop.label} · Kpop Wiki Gallery`
                      : "Official Concept Portrait · Hearts2Hearts"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxMode((m) =>
                      m === "portrait" ? "backdrop" : "portrait",
                    )
                  }
                  className="glass-pill rounded-full px-3 py-1.5 text-[11px] font-bold text-[#162442] cursor-pointer"
                >
                  {lightboxMode === "portrait" ? "View Backdrop" : "View Portrait"}
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  aria-label="Zoom out"
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs font-bold text-slate-600">{zoom}x</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
                  aria-label="Zoom in"
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close full photo"
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className="relative flex-1 overflow-auto rounded-[1.5rem] border-[3px] bg-slate-900/95 p-2"
              style={{ borderColor: member.accentHex }}
            >
              <div
                className="relative mx-auto h-[62vh] w-full transition-transform duration-200 sm:h-[68vh]"
                style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
              >
                <Image
                  src={lightboxMode === "backdrop" ? activeBackdrop.url : member.portraitUrl}
                  alt={`${member.name} official full photo`}
                  fill
                  unoptimized
                  referrerPolicy="no-referrer"
                  sizes="90vw"
                  className="object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
