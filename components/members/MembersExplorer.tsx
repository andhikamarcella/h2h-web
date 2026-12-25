"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, Maximize2, MessageCircleHeart, Sparkles, X } from "lucide-react";
import { MEMBERS, type MemberProfile } from "@/lib/data/members";
import { MemberPortraitArtwork } from "@/components/members/MemberPortraitArtwork";
import { S2UIdCardGenerator } from "@/components/members/S2UIdCardGenerator";
import { useAppState } from "@/components/providers/AppStateProvider";

export function MembersExplorer() {
  const { favoriteMembers, toggleFavoriteMember, resolvedLanguage, t } = useAppState();
  const [filter, setFilter] = useState<"All" | "Vocalists" | "Dancers" | "Favorites">("All");
  const [popupMember, setPopupMember] = useState<MemberProfile | null>(null);
  const [popupMode, setPopupMode] = useState<"portrait" | "backdrop">("portrait");

  useEffect(() => {
    if (!popupMember) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopupMember(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popupMember]);

  const filtered = MEMBERS.filter((m) => {
    if (filter === "Favorites") return favoriteMembers.includes(m.id);
    if (filter === "Vocalists")
      return m.positions.some((p) => p.toLowerCase().includes("vocal"));
    if (filter === "Dancers")
      return m.positions.some((p) => p.toLowerCase().includes("dancer"));
    return true;
  });

  const filterLabels: Record<typeof filter, string> = {
    All: t.members.all,
    Vocalists: t.members.vocalists,
    Dancers: t.members.dancers,
    Favorites: t.members.favorites,
  };

  return (
    <div className="space-y-8">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["All", "Vocalists", "Dancers", "Favorites"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                filter === tab
                  ? "glossy-btn text-white"
                  : "glass-pill text-[#162442] hover:bg-white"
              }`}
            >
              {filterLabels[tab]}
              {tab === "Favorites" && ` (${favoriteMembers.length})`}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-slate-600">
          {filtered.length} / {MEMBERS.length} Hearts2Hearts
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-[2rem] p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-pink-400" />
          <h3 className="font-display mt-3 text-xl font-bold text-[#162442]">
            No favorite members saved yet
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Tap the heart icon on any member photobook card to save your biases!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((member, idx) => {
            const isFav = favoriteMembers.includes(member.id);
            return (
              <div
                key={member.id}
                style={{ animationDelay: `${idx * 55}ms` }}
                className="glass-card animate-fade-up group relative flex flex-col justify-between overflow-hidden rounded-[2rem] p-4 transition duration-300 hover:-translate-y-1.5 active:scale-[0.99]"
              >
                {/* Unique member subtle ambient concept backdrop (reuses already-cached portraitUrl to save ~1MB on mobile) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-32 opacity-20 transition-opacity duration-500 group-hover:opacity-35"
                >
                  <Image
                    src={member.portraitUrl}
                    alt=""
                    fill
                    unoptimized
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 768px) 90vw, 25vw"
                    className="object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white" />
                </div>

                <div className="relative z-10">
                  <div className="relative">
                    <Link href={`/members/${member.slug}`}>
                      <MemberPortraitArtwork member={member} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setPopupMode("portrait");
                        setPopupMember(member);
                      }}
                      aria-label={`Full photo of ${member.name}`}
                      title={t.members.viewFullPhoto}
                      className="glass-pill absolute top-11 left-3 z-20 flex h-8 items-center gap-1 rounded-full px-2.5 text-[10px] font-bold text-[#162442] transition hover:scale-105 hover:bg-white cursor-pointer"
                    >
                      <Maximize2 className="h-3 w-3 text-sky-500" />
                      {t.members.viewFullPhoto}
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleFavoriteMember(member.id)}
                      aria-label={isFav ? `Remove ${member.name} from favorites` : `Favorite ${member.name}`}
                      className="glass-pill absolute top-11 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full transition hover:scale-110 cursor-pointer"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFav ? "fill-pink-500 text-pink-500" : "text-slate-600"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="mt-4 px-1">
                    <div className="flex flex-wrap gap-1.5">
                      {member.positions.slice(0, 3).map((pos) => (
                        <span
                          key={pos}
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${member.badgeClass}`}
                        >
                          {pos}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {resolvedLanguage === "id" ? member.bioId : member.bio}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 px-1 pt-2">
                  <Link
                    href={`/members/${member.slug}`}
                    className="glossy-btn flex-1 rounded-full py-2 text-center text-xs font-bold"
                  >
                    {t.members.openPhotobook}
                  </Link>
                  <Link
                    href={`/ai?companion=${member.id}`}
                    title={`Chat with ${member.aiCompanion.title}`}
                    className="glass-pill inline-flex items-center justify-center gap-1 rounded-full px-3 py-2 text-xs font-bold text-pink-700 hover:bg-pink-50"
                  >
                    <MessageCircleHeart className="h-3.5 w-3.5" />
                    <Sparkles className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* S2U Digital ID Card Generator */}
      <S2UIdCardGenerator />

      {/* Quick Full-Photo Popup Modal */}
      {popupMember && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${popupMember.name} full photo`}
          onClick={() => setPopupMember(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-fade-up relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border-2 border-white bg-white/95 p-4 shadow-2xl sm:p-5"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 bg-white text-base"
                  style={{ borderColor: popupMember.accentHex }}
                >
                  {popupMember.emoji}
                </span>
                <div>
                  <p className="font-display text-lg font-bold text-[#162442]">
                    {popupMember.name} ({popupMember.koreanName})
                  </p>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {popupMember.positions.join(" · ")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPopupMode((m) =>
                      m === "portrait" ? "backdrop" : "portrait",
                    )
                  }
                  className="glass-pill rounded-full px-3 py-1.5 text-[11px] font-bold text-[#162442] cursor-pointer"
                >
                  {popupMode === "portrait" ? "Backdrop" : "Portrait"}
                </button>
                <Link
                  href={`/members/${popupMember.slug}`}
                  className="glossy-btn rounded-full px-3.5 py-1.5 text-xs font-bold"
                >
                  {t.members.openPhotobook}
                </Link>
                <button
                  type="button"
                  onClick={() => setPopupMember(null)}
                  aria-label="Close"
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-full text-rose-600 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className="relative h-[64vh] w-full overflow-hidden rounded-[1.5rem] border-[3px] bg-slate-900"
              style={{ borderColor: popupMember.accentHex }}
            >
              <Image
                src={
                  popupMode === "backdrop"
                    ? popupMember.backdropUrl
                    : popupMember.portraitUrl
                }
                alt={`${popupMember.name} official ${popupMode}`}
                fill
                unoptimized
                referrerPolicy="no-referrer"
                sizes="90vw"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
