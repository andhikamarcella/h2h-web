"use client";

import React, { useState } from "react";
import { BarChart3, Clapperboard, Megaphone, Music2, Sparkles } from "lucide-react";
import type { AlbumRelease } from "@/lib/data/discography";
import { useAppState } from "@/components/providers/AppStateProvider";

export function AlbumDetailInteractive({ album }: { album: AlbumRelease }) {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const hasFanchant = Boolean(album.fanchantGuide);
  const [tab, setTab] = useState<"tracks" | "fanchant">("tracks");
  const [lyricMode, setLyricMode] = useState<"all" | "hangul" | "roman" | "meaning">("all");

  return (
    <div className="glass-card rounded-[2rem] p-6 sm:p-8">
      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/80 pb-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("tracks")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
              tab === "tracks" ? "glossy-btn text-white" : "glass-pill text-[#162442] hover:bg-white"
            }`}
          >
            <Music2 className="h-3.5 w-3.5" />
            {isId ? "Tracklist & Kredit" : "Tracklist & Credits"}
          </button>

          {hasFanchant && (
            <button
              type="button"
              onClick={() => setTab("fanchant")}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                tab === "fanchant"
                  ? "glossy-pink-btn text-white"
                  : "glass-pill text-[#162442] hover:bg-white"
              }`}
            >
              <Megaphone className="h-3.5 w-3.5" />
              {isId ? "Panduan Fanchant S2U" : "S2U Fanchant Guide"}
            </button>
          )}
        </div>

        {tab === "fanchant" && hasFanchant && (
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: isId ? "Semua" : "All" },
                { id: "hangul", label: "한글" },
                { id: "roman", label: "Roman" },
                { id: "meaning", label: isId ? "Arti" : "Note" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLyricMode(opt.id)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                  lyricMode === opt.id
                    ? "bg-[#162442] text-white"
                    : "border border-white bg-white/75 text-slate-700 hover:bg-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {tab === "tracks" ? (
        <div className="mt-5 space-y-8">
          {/* Tracklist */}
          <div className="divide-y divide-white/80">
            {album.tracks.map((track) => (
              <div
                key={track.number}
                className="flex flex-wrap items-center justify-between gap-3 py-3.5"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 font-mono text-xs font-bold text-sky-800">
                    {String(track.number).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-bold text-[#162442]">
                      {track.title}{" "}
                      {track.koreanTitle && (
                        <span className="text-sm font-medium text-slate-500">
                          ({track.koreanTitle})
                        </span>
                      )}
                    </p>
                    {track.note && <p className="text-xs text-slate-500">{track.note}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {track.duration && (
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      {track.duration}
                    </span>
                  )}
                  {track.isTitle && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-[11px] font-extrabold text-amber-800">
                      <Sparkles className="h-3 w-3" /> TITLE TRACK
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Credits & MV Director */}
          {album.credits && (
            <div className="rounded-3xl border border-white bg-white/75 p-5">
              <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#162442]">
                <Clapperboard className="h-4 w-4 text-sky-500" />
                {isId ? "Kredit Produksi & Sutradara MV" : "Production Credits & MV Director"}
              </h3>
              <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-3">
                  <dt className="font-extrabold text-sky-700 uppercase">Label</dt>
                  <dd className="mt-1 font-semibold text-[#162442]">{album.credits.label}</dd>
                </div>
                {album.credits.mvDirector && (
                  <div className="rounded-2xl border border-pink-100 bg-pink-50/70 p-3">
                    <dt className="font-extrabold text-pink-700 uppercase">MV Director</dt>
                    <dd className="mt-1 font-semibold text-[#162442]">{album.credits.mvDirector}</dd>
                  </div>
                )}
                {album.credits.producers && (
                  <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-3">
                    <dt className="font-extrabold text-amber-700 uppercase">
                      {isId ? "Produser / Remix" : "Producers / Remixers"}
                    </dt>
                    <dd className="mt-1 font-semibold text-[#162442]">{album.credits.producers}</dd>
                  </div>
                )}
                {album.credits.partner && (
                  <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3">
                    <dt className="font-extrabold text-emerald-700 uppercase">
                      {isId ? "Partner Kolaborasi" : "Partner"}
                    </dt>
                    <dd className="mt-1 font-semibold text-[#162442]">{album.credits.partner}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* Line Distribution Bar Chart */}
          {album.lineDistribution && album.lineDistribution.length > 0 && (
            <div className="rounded-3xl border border-white bg-white/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#162442]">
                  <BarChart3 className="h-4 w-4 text-pink-500" />
                  {isId ? "Distribusi Vokal Member (Estimasi)" : "Member Line Distribution (Est.)"}
                </h3>
                <span className="text-[10px] font-semibold text-slate-500">
                  {isId
                    ? "Estimasi berdasarkan versi audio resmi"
                    : "Estimated from official title track audio"}
                </span>
              </div>
              <div className="mt-4 space-y-2.5">
                {album.lineDistribution.map((entry) => (
                  <div key={entry.member} className="flex items-center gap-3 text-xs">
                    <span className="w-16 shrink-0 font-bold text-[#162442]">{entry.member}</span>
                    <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-slate-200/70 p-0.5">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, entry.percent * 4.5)}%`,
                          backgroundColor: entry.color,
                        }}
                      />
                    </div>
                    <span className="w-11 shrink-0 text-right font-mono font-bold text-slate-700">
                      {entry.percent.toFixed(1)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : album.fanchantGuide ? (
        <div className="mt-5 space-y-6">
          <p className="rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs font-medium text-sky-900">
            {isId ? album.fanchantGuide.introNoteId : album.fanchantGuide.introNoteEn}
          </p>

          {album.fanchantGuide.videoId && (
            <div className="overflow-hidden rounded-3xl border-4 border-white bg-slate-900 shadow-lg">
              <div className="aspect-video w-full">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${album.fanchantGuide.videoId}?rel=0`}
                  title={`${album.title} Official Cheering Guide`}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {album.fanchantGuide.sections.map((sec) => (
              <div
                key={sec.section}
                className="rounded-3xl border border-white bg-white/85 p-5 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-bold text-[#162442]">
                    {sec.section}
                  </span>
                  <span className="rounded-full bg-yellow-100 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-800">
                    {sec.cue}
                  </span>
                </div>

                {(lyricMode === "all" || lyricMode === "hangul") && (
                  <p className="mt-2.5 text-sm font-bold text-slate-900">{sec.hangul}</p>
                )}
                {(lyricMode === "all" || lyricMode === "roman") && (
                  <p className="mt-1 text-xs font-semibold text-sky-700">{sec.romanization}</p>
                )}
                {(lyricMode === "all" || lyricMode === "meaning") && (
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {isId ? sec.meaningId : sec.meaningEn}
                  </p>
                )}

                <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-[11px] font-extrabold text-pink-800">
                  <Megaphone className="h-3 w-3" />
                  {sec.chant}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
