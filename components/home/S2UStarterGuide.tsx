"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Heart, Play, Sparkles, Tv } from "lucide-react";
import { MEMBERS } from "@/lib/data/members";
import { useAppState } from "@/components/providers/AppStateProvider";

const STARTER_EPISODES = [
  {
    videoId: "Ay7nG31ayEM",
    title: "Hearts Chase EP.1",
    descId: "Awal yang pas untuk mengenal kepribadian dan kehebohan 8 member.",
    descEn: "Best first watch to meet all eight members' chemistry and humor.",
  },
  {
    videoId: "q-uF3WtQWow",
    title: "Chat Hearts2Hearts (Teaser)",
    descId: "Intip reality show perdana Hearts2Hearts yang tayang di Wavve/KOCOWA+.",
    descEn: "Peek at their debut reality series from Wavve/KOCOWA+.",
  },
  {
    videoId: "iHNHdNlSWxA",
    title: "'The Chase' MV Commentary",
    descId: "Cerita balik layar debut langsung dari para member.",
    descEn: "Behind-the-scenes debut stories directly from the members.",
  },
  {
    videoId: "E4eggaqtjr8",
    title: "Carmen's Bali Vlog",
    descId: "Vlog liburan hangat Carmen di kampung halaman, Bali.",
    descEn: "Warm holiday travel vlog from Carmen's hometown, Bali.",
  },
];

export function S2UStarterGuide() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  return (
    <section
      id="s2u-guide"
      className="glass-card relative overflow-hidden rounded-[2rem] p-5 sm:rounded-[2.5rem] sm:p-8 lg:p-10"
    >
      <div className="pointer-events-none absolute -top-20 right-6 h-60 w-60 rounded-full bg-sky-300/35 blur-3xl" />

      <div className="relative z-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-[11px] font-extrabold text-sky-700">
              <Sparkles className="h-3.5 w-3.5" />
              {isId ? "BARU JADI S2U?" : "NEW TO S2U?"}
            </span>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#162442] sm:text-3xl">
              {isId ? "Panduan Cepat S2U & Julukan Member" : "S2U Starter Guide & Member Chemi"}
            </h2>
          </div>
          <Link
            href="/watch"
            className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white"
          >
            <Tv className="h-3.5 w-3.5 text-sky-500" />
            {isId ? "Buka Heartflix" : "Open Heartflix"} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Core Identity Cards */}
        <div className="grid gap-3.5 md:grid-cols-3">
          <div className="rounded-3xl border border-white bg-white/85 p-4 shadow-xs">
            <p className="text-[10px] font-extrabold tracking-wider text-sky-600 uppercase">
              {isId ? "Nama Grup" : "Group Name"}
            </p>
            <p className="font-display mt-1 text-lg font-bold text-[#162442]">
              Hearts2Hearts (하츠투하츠)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {isId
                ? "Girl group 8 member SM Entertainment yang debut pada 24 Februari 2025 dengan 'The Chase'."
                : "8-member SM Entertainment girl group who debuted on February 24, 2025 with 'The Chase'."}
            </p>
          </div>

          <div className="rounded-3xl border border-white bg-white/85 p-4 shadow-xs">
            <p className="text-[10px] font-extrabold tracking-wider text-pink-600 uppercase">
              {isId ? "Nama Fandom" : "Fandom Name"}
            </p>
            <p className="font-display mt-1 flex items-center gap-1.5 text-lg font-bold text-[#162442]">
              S2U (하츄 / Hachyu) <Heart className="h-4 w-4 fill-pink-400 text-pink-500" />
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {isId
                ? "Dibaca 'Ha-chyu' atau 'Hearts to You' — simbol hati yang selalu terhubung antara H2H dan fans."
                : "Pronounced 'Ha-chyu' ('Hearts to You') — representing hearts always connected with the group."}
            </p>
          </div>

          <div className="rounded-3xl border border-white bg-gradient-to-br from-sky-100/90 to-cyan-50/90 p-4 shadow-xs">
            <p className="text-[10px] font-extrabold tracking-wider text-sky-700 uppercase">
              {isId ? "Warna Resmi" : "Official Color"}
            </p>
            <p className="font-display mt-1 flex items-center gap-2 text-lg font-bold text-[#162442]">
              <span className="inline-block h-4 w-4 rounded-full border-2 border-white bg-sky-400 shadow-xs" />
              Sky Blue
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              {isId
                ? "Warna biru langit jernih yang melambangkan koneksi terbuka dan semangat segar delapan member."
                : "Clear sky blue symbolizing open connection and the bright energy of all eight members."}
            </p>
          </div>
        </div>

        {/* Member Nicknames Grid */}
        <div>
          <p className="mb-2.5 text-xs font-extrabold tracking-wider text-slate-500 uppercase">
            {isId ? "Julukan & Emoji Member" : "Member Nicknames & Emojis"}
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {MEMBERS.map((m) => (
              <Link
                key={m.id}
                href={`/members/${m.slug}`}
                className="rounded-2xl border border-white bg-white/80 px-3.5 py-2.5 transition hover:bg-white"
              >
                <p className="font-display text-sm font-bold text-[#162442]">
                  {m.emoji} {m.name}
                </p>
                <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-600">
                  {m.nicknames?.join(" · ") || m.emojiLabel}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Must-Watch Heartflix Starter Episodes */}
        <div>
          <p className="mb-2.5 text-xs font-extrabold tracking-wider text-slate-500 uppercase">
            {isId ? "Episode Wajib Tonton di Heartflix" : "Must-Watch Starter Episodes"}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {STARTER_EPISODES.map((ep) => (
              <Link
                key={ep.videoId}
                href={`/watch/player/${ep.videoId}`}
                className="group flex flex-col justify-between rounded-2xl border border-white bg-white/85 p-3.5 transition hover:-translate-y-0.5 hover:bg-white"
              >
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-extrabold text-rose-700">
                    <Play className="h-2.5 w-2.5 fill-rose-600" /> Heartflix
                  </span>
                  <p className="font-display mt-2 text-sm font-bold text-[#162442] group-hover:text-sky-600">
                    {ep.title}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    {isId ? ep.descId : ep.descEn}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
