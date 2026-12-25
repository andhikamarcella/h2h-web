"use client";

import React, { useState } from "react";
import { Award, Disc3, Globe2, Sparkles, TrendingUp, Trophy } from "lucide-react";
import { ACHIEVEMENTS_DATA } from "@/lib/data/achievements";
import { useAppState } from "@/components/providers/AppStateProvider";

export function TrophyRoomSection() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const [tab, setTab] = useState<"milestones" | "wins" | "awards" | "roles">("milestones");

  const stats = [
    {
      value: ACHIEVEMENTS_DATA.statsOverview.musicShowWins,
      label: isId ? "Piala Music Show" : "Music Show Wins",
      accent: "from-amber-200/80 to-yellow-100/80 text-amber-900",
    },
    {
      value: ACHIEVEMENTS_DATA.statsOverview.albumCertifications,
      label: isId ? "Sertifikasi Album" : "Certifications",
      accent: "from-sky-200/80 to-cyan-100/80 text-sky-900",
    },
    {
      value: ACHIEVEMENTS_DATA.statsOverview.spotify100MTracks,
      label: "Spotify 100M+",
      accent: "from-emerald-200/80 to-teal-100/80 text-emerald-900",
    },
    {
      value: ACHIEVEMENTS_DATA.statsOverview.spotify200MTracks,
      label: "Spotify 200M+",
      accent: "from-pink-200/80 to-rose-100/80 text-pink-900",
    },
  ];

  return (
    <section
      id="trophy-room"
      className="glass-card relative overflow-hidden rounded-[2.25rem] p-6 sm:p-8"
    >
      <div className="pointer-events-none absolute -top-16 -right-12 h-56 w-56 rounded-full bg-yellow-200/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-12 h-56 w-56 rounded-full bg-sky-200/50 blur-3xl" />

      <div className="relative z-10 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-yellow-100/90 px-3 py-1 text-[11px] font-extrabold text-amber-900">
              <Trophy className="h-3.5 w-3.5 text-amber-600" />
              {isId ? "RAK PIALA & REKOR" : "TROPHY ROOM & MILESTONES"}
            </span>
            <h2 className="font-display mt-2 text-2xl font-bold text-[#162442] sm:text-3xl">
              {isId ? "Sertifikasi, Chart & Penghargaan" : "Certifications, Charts & Awards"}
            </h2>
          </div>
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            Updated {ACHIEVEMENTS_DATA.lastUpdated}
          </span>
        </div>

        {/* 4 Glass Stat Orbs */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((st) => (
            <div
              key={st.label}
              className={`rounded-3xl border-2 border-white bg-gradient-to-br ${st.accent} p-4 text-center shadow-sm backdrop-blur-md`}
            >
              <p className="font-display text-3xl font-bold sm:text-4xl">{st.value}</p>
              <p className="mt-0.5 text-[11px] font-extrabold uppercase tracking-wider opacity-85">
                {st.label}
              </p>
            </div>
          ))}
        </div>

        {/* Album Certifications Glass Shelf */}
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENTS_DATA.certifications.map((cert) => (
            <article
              key={cert.id}
              className="holo-foil rounded-3xl border-2 border-white bg-white/80 p-4 shadow-sm backdrop-blur-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-800">
                  <Disc3 className="h-3 w-3" /> {cert.body}
                </span>
                <span className="font-mono text-[11px] font-bold text-slate-500">{cert.year}</span>
              </div>
              <p className="font-display mt-2 text-lg font-bold text-[#162442]">{cert.level}</p>
              <p className="mt-0.5 text-xs font-bold text-slate-700">{cert.release}</p>
              <p className="mt-1 text-[11px] text-slate-500">{cert.peakChart}</p>
              <p className="mt-2 font-mono text-[11px] font-bold text-amber-800">
                {cert.reportedSales.toLocaleString("en-US")} {isId ? "kopi tercatat" : "reported sales"}
              </p>
            </article>
          ))}
        </div>

        {/* Detail Tabs */}
        <div className="flex flex-wrap gap-2 pt-1">
          {(
            [
              { id: "milestones", label: isId ? "Chart & Streaming" : "Charts & Streaming", icon: TrendingUp },
              { id: "wins", label: isId ? "Piala Music Show (9)" : "Music Show Wins (9)", icon: Trophy },
              { id: "awards", label: isId ? "Penghargaan Besar (18)" : "Major Awards (18)", icon: Award },
              { id: "roles", label: isId ? "Duta Resmi (3)" : "Ambassadorships (3)", icon: Globe2 },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  tab === item.id
                    ? "glossy-btn text-white"
                    : "glass-pill text-[#162442] hover:bg-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {tab === "milestones" && (
          <div className="grid gap-3.5 md:grid-cols-3">
            {ACHIEVEMENTS_DATA.chartAndStreamingMilestones.map((ms) => (
              <div
                key={ms.id}
                className="rounded-3xl border border-white bg-white/85 p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-pink-100 px-2.5 py-0.5 text-[10px] font-extrabold text-pink-800">
                    {ms.song}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-500">{ms.year}</span>
                </div>
                <h3 className="font-display mt-2 text-base font-bold text-[#162442]">
                  {isId ? ms.title.id : ms.title.en}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {isId ? ms.detail.id : ms.detail.en}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === "wins" && (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {ACHIEVEMENTS_DATA.musicShowWins.map((win) => (
              <div
                key={win.winNumber}
                className="flex items-center justify-between gap-3 rounded-2xl border border-white bg-white/85 px-4 py-3 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold text-[#162442] text-sm">
                    #{win.winNumber} · {win.song}
                  </p>
                  <p className="text-xs text-slate-600">
                    {win.show}
                    {win.note ? ` · ${win.note}` : ""}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[11px] font-bold text-sky-700">
                  {win.date}
                </span>
              </div>
            ))}
          </div>
        )}

        {tab === "awards" && (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {ACHIEVEMENTS_DATA.majorAwards.map((aw, idx) => (
              <div
                key={`${aw.ceremony}-${aw.category}-${idx}`}
                className="rounded-2xl border border-white bg-white/85 px-4 py-3 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold text-amber-700 uppercase">
                    {aw.ceremony}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-slate-500">{aw.year}</span>
                </div>
                <p className="mt-1 text-sm font-bold text-[#162442]">{aw.category}</p>
                <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-sky-700">
                  <Sparkles className="h-3 w-3" /> {aw.recipient}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === "roles" && (
          <div className="grid gap-3.5 md:grid-cols-3">
            {ACHIEVEMENTS_DATA.ambassadorships.map((role) => (
              <div
                key={role.organization}
                className="rounded-3xl border border-white bg-white/85 p-4 shadow-xs"
              >
                <span className="font-mono text-[11px] font-bold text-sky-700">{role.date}</span>
                <h3 className="font-display mt-1.5 text-base font-bold text-[#162442]">
                  {isId ? role.title.id : role.title.en}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{role.organization}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
