"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Award, Bookmark, Check, Copy, Download, Flame, Play, Sparkles, Trash2 } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useWatch } from "./WatchContext";
import { formatSecondsClock } from "./watch-helpers";

function computeStreak(timestamps: number[]): {
  current: number;
  longest: number;
  last7: { label: string; active: boolean }[];
} {
  const daysSet = new Set(
    timestamps.map((ts) => new Date(ts).toISOString().slice(0, 10)),
  );
  const sortedDays = Array.from(daysSet).sort();

  let longest = 0;
  let run = 0;
  let prevMs = 0;
  for (const d of sortedDays) {
    const ms = new Date(`${d}T00:00:00Z`).getTime();
    if (prevMs && Math.round((ms - prevMs) / 86_400_000) === 1) {
      run++;
    } else {
      run = 1;
    }
    if (run > longest) longest = run;
    prevMs = ms;
  }

  let current = 0;
  const now = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(now.getTime() - i * 86_400_000).toISOString().slice(0, 10);
    if (daysSet.has(d)) {
      current++;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  const labels = ["S", "M", "T", "W", "T", "F", "S"];
  const last7 = Array.from({ length: 7 }).map((_, idx) => {
    const offset = 6 - idx;
    const dt = new Date(now.getTime() - offset * 86_400_000);
    const iso = dt.toISOString().slice(0, 10);
    return { label: labels[dt.getDay()], active: daysSet.has(iso) };
  });

  return { current, longest, last7 };
}

export function HeartflixWrapped() {
  const {
    series,
    episodes,
    watchHistory,
    continueWatching,
    activeProfileId,
    getProfileDisplay,
    likedShorts,
    savedMoments,
    updateSavedMomentNote,
    removeSavedMoment,
  } = useWatch();

  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const activeProfile = getProfileDisplay(activeProfileId);

  const stats = useMemo(() => {
    const epMap = new Map(episodes.map((e) => [e.videoId, e]));
    let totalSec = 0;
    const memberCounts = new Map<string, number>();
    const seriesCounts = new Map<string, number>();

    for (const h of watchHistory) {
      totalSec += h.durationSeconds || epMap.get(h.videoId)?.durationSeconds || 0;
      const ep = epMap.get(h.videoId);
      if (!ep) continue;
      seriesCounts.set(ep.seriesSlug, (seriesCounts.get(ep.seriesSlug) ?? 0) + 1);
      for (const m of ep.members ?? []) {
        memberCounts.set(m, (memberCounts.get(m) ?? 0) + 1);
      }
    }
    for (const c of continueWatching) {
      totalSec += c.currentTime || 0;
    }

    const totalHours = (totalSec / 3600).toFixed(1);
    const watchedSet = new Set(watchHistory.map((h) => h.videoId));

    const topSeriesEntry = Array.from(seriesCounts.entries()).sort((a, b) => b[1] - a[1])[0];
    const topSeriesObj = topSeriesEntry
      ? series.find((s) => s.slug === topSeriesEntry[0])
      : series[0];
    const topSeriesPct = topSeriesObj && topSeriesObj.episodes.length > 0
      ? Math.round(
          (topSeriesObj.episodes.filter((e) => watchedSet.has(e.videoId)).length /
            topSeriesObj.episodes.length) *
            100,
        )
      : 0;

    const topMemberEntry = Array.from(memberCounts.entries()).sort((a, b) => b[1] - a[1])[0];
    const topMember = topMemberEntry?.[0] || (activeProfileId !== "s2u" ? activeProfile.name : "OT8");

    const s2cret = series.find((s) => s.slug === "s2cret-diary");
    const s2cretWatched = s2cret
      ? s2cret.episodes.filter((e) => watchedSet.has(e.videoId)).length
      : 0;
    const vlogs = series.find((s) => s.slug === "solo-unit-vlogs");
    const vlogsWatched = vlogs
      ? vlogs.episodes.filter((e) => watchedSet.has(e.videoId)).length
      : 0;

    const streak = computeStreak(watchHistory.map((h) => h.completedAt));

    const missions = [
      {
        id: "first-watch",
        title: isId ? "Tontonan Pertama" : "First Play",
        desc: isId ? "Tonton episode pertamamu" : "Watch your first episode",
        cur: Math.min(1, watchHistory.length),
        target: 1,
      },
      {
        id: "binge-10",
        title: isId ? "Maraton S2U" : "S2U Binge Watcher",
        desc: isId ? "Selesaikan 10 episode" : "Complete 10 episodes",
        cur: Math.min(10, watchHistory.length),
        target: 10,
      },
      {
        id: "vlogs-5",
        title: isId ? "Teman Liburan" : "Travel Buddy",
        desc: isId ? "Tonton 5 vlog liburan / member" : "Watch 5 Holiday / Member Vlogs",
        cur: Math.min(5, vlogsWatched),
        target: 5,
      },
      {
        id: "s2cret-done",
        title: isId ? "Penjaga S2cret" : "S2cret Keeper",
        desc: isId ? "Tamatkan S2cret Diary" : "Finish S2cret Diary",
        cur: s2cretWatched,
        target: Math.max(1, s2cret?.episodes.length ?? 12),
      },
      {
        id: "shorts-lover",
        title: isId ? "Penggemar Shorts" : "Shorts Fan",
        desc: isId ? "Sukai 5 Hearts2Hearts Shorts" : "Like 5 Hearts2Hearts Shorts",
        cur: Math.min(5, likedShorts.length),
        target: 5,
      },
      {
        id: "moment-collector",
        title: isId ? "Kolektor Momen" : "Moment Collector",
        desc: isId ? "Simpan 3 timestamp momen" : "Bookmark 3 timestamp moments",
        cur: Math.min(3, savedMoments.length),
        target: 3,
      },
    ];

    return {
      totalHours,
      watchedCount: watchHistory.length,
      topSeriesTitle: topSeriesObj?.title ?? "Hearts2Hearts",
      topSeriesPct,
      topMember,
      streak,
      missions,
    };
  }, [watchHistory, continueWatching, episodes, series, activeProfileId, activeProfile.name, likedShorts.length, savedMoments.length, isId]);

  const handleDownloadWrapped = () => {
    const w = 1080;
    const h = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#141414");
    bg.addColorStop(0.55, "#2b0c10");
    bg.addColorStop(1, "#0f172a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "#e50914";
    ctx.font = "bold 46px system-ui, sans-serif";
    ctx.fillText("HEARTFLIX", 84, 150);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 32px system-ui, sans-serif";
    ctx.fillText("2026 WRAPPED", 84, 210);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 86px system-ui, sans-serif";
    ctx.fillText(activeProfile.name, 84, 340);

    const drawCard = (y: number, label: string, value: string, sub: string) => {
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(84, y, w - 168, 250);
      ctx.fillStyle = "#f5c518";
      ctx.font = "bold 30px system-ui, sans-serif";
      ctx.fillText(label.toUpperCase(), 132, y + 72);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 92px system-ui, sans-serif";
      ctx.fillText(value, 132, y + 170);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "28px system-ui, sans-serif";
      ctx.fillText(sub, 132, y + 218);
    };

    drawCard(460, "Total Watch Time", `${stats.totalHours} hrs`, `${stats.watchedCount} episodes completed`);
    drawCard(750, "Top Series", `${stats.topSeriesPct}%`, stats.topSeriesTitle.slice(0, 32));
    drawCard(1040, "Top Member", stats.topMember, "Most watched spotlight");
    drawCard(1330, "Watch Streak", `${stats.streak.current} days`, `Longest streak: ${stats.streak.longest} days`);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "bold 32px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("h2hweb.vercel.app/watch", w / 2, 1790);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `heartflix-wrapped-${activeProfile.name.toLowerCase().replace(/\s+/g, "-")}.png`;
    a.click();
  };

  return (
    <div className="mb-6 space-y-4">
      <section className="grid gap-4 lg:grid-cols-12">
        {/* Heartflix Wrapped Story Card + Streak */}
        <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-gradient-to-br from-[#2a0c10] via-[#1a1a1a] to-[#141414] p-4 sm:p-5 lg:col-span-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#e50914] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              {isId ? "Ringkasan Heartflix" : "Heartflix Wrapped"}
            </p>
            <h2 className="mt-1 text-lg font-bold text-white sm:text-xl">
              {isId ? `Statistik Tontonan ${activeProfile.name}` : `${activeProfile.name}'s Stats`}
            </h2>
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                <p className="text-[10px] font-bold text-neutral-400 uppercase">
                  {isId ? "Waktu Tonton" : "Watch Time"}
                </p>
                <p className="mt-0.5 text-2xl font-black text-white">
                  {stats.totalHours}{isId ? " j" : "h"}
                </p>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                <p className="text-[10px] font-bold text-neutral-400 uppercase">
                  {isId ? "Selesai" : "Completed"}
                </p>
                <p className="mt-0.5 text-2xl font-black text-white">{stats.watchedCount}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                <p className="text-[10px] font-bold text-neutral-400 uppercase">
                  {isId ? "Member Favorit" : "Top Member"}
                </p>
                <p className="mt-0.5 truncate text-base font-bold text-amber-300">{stats.topMember}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-black/40 p-3">
                <p className="text-[10px] font-bold text-neutral-400 uppercase">
                  {isId ? "Serial Teratas" : "Top Series"}
                </p>
                <p className="mt-0.5 truncate text-base font-bold text-sky-300">{stats.topSeriesPct}%</p>
              </div>
            </div>

            {/* Watch Streak 7-day Mini Bar */}
            <div className="mt-3 rounded-lg border border-white/10 bg-black/40 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-white">
                  <Flame className="h-3.5 w-3.5 text-amber-400" />
                  {isId
                    ? `${stats.streak.current} hari beruntun`
                    : `${stats.streak.current} day streak`}
                </span>
                <span className="font-mono text-[10px] text-neutral-400">
                  {isId ? `Rekor: ${stats.streak.longest}h` : `Best: ${stats.streak.longest}d`}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-7 gap-1.5 text-center">
                {stats.streak.last7.map((d, idx) => (
                  <div
                    key={`${d.label}-${idx}`}
                    className={`rounded py-1 text-[10px] font-bold ${
                      d.active ? "bg-[#e50914] text-white" : "bg-white/10 text-neutral-500"
                    }`}
                  >
                    {d.label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDownloadWrapped}
            className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-white py-2.5 text-xs font-bold text-black transition hover:bg-neutral-200"
          >
            <Download className="h-3.5 w-3.5" />
            {isId ? "Unduh Story PNG (9:16)" : "Download Story PNG (9:16)"}
          </button>
        </div>

        {/* S2U Stamp Card / Marathon Missions */}
        <div className="rounded-xl border border-white/10 bg-[#1a1a1a] p-4 sm:p-5 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
              <Award className="h-4 w-4 text-amber-400" />
              {isId ? "Kartu Stempel S2U & Misi" : "S2U Stamp Card & Missions"}
            </p>
            <span className="shrink-0 font-mono text-xs font-bold text-emerald-400">
              {stats.missions.filter((m) => m.cur >= m.target).length}/{stats.missions.length}{" "}
              {isId ? "Terbuka" : "Unlocked"}
            </span>
          </div>

          <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2">
            {stats.missions.map((m) => {
              const done = m.cur >= m.target;
              const pct = Math.min(100, Math.round((m.cur / m.target) * 100));
              return (
                <div
                  key={m.id}
                  className={`rounded-lg border p-3 ${
                    done
                      ? "border-emerald-400/40 bg-emerald-500/10"
                      : "border-white/10 bg-[#141414]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-bold text-white">{m.title}</p>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        done ? "bg-emerald-500 text-black" : "bg-white/10 text-neutral-300"
                      }`}
                    >
                      {done ? "✓" : `${m.cur}/${m.target}`}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-neutral-400">{m.desc}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full transition-all ${done ? "bg-emerald-400" : "bg-[#e50914]"}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Saved Timestamp Moments */}
      {savedMoments.length > 0 && (
        <section className="rounded-xl border border-white/10 bg-[#1a1a1a] p-4 sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
              <Bookmark className="h-4 w-4 text-[#e50914]" />
              {isId ? `Momen Tersimpan (${savedMoments.length})` : `Saved Moments (${savedMoments.length})`}
            </p>
            <span className="text-[11px] text-neutral-400">
              {isId
                ? "Ketuk untuk langsung lompat ke detiknya"
                : "Tap to jump straight to that timestamp"}
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {savedMoments.map((m) => (
              <div
                key={m.id}
                className="flex flex-col gap-2 rounded-lg border border-white/10 bg-[#141414] p-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/watch/player/${m.videoId}?t=${m.seconds}`}
                      className="block truncate text-xs font-bold text-white hover:underline"
                    >
                      {m.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-[11px] text-amber-300">
                      @ {formatSecondsClock(m.seconds)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Link
                      href={`/watch/player/${m.videoId}?t=${m.seconds}`}
                      className="flex h-7 w-7 items-center justify-center rounded bg-white text-black hover:bg-neutral-200"
                      aria-label={`Play ${m.title} at ${formatSecondsClock(m.seconds)}`}
                    >
                      <Play className="h-3 w-3 fill-black" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${window.location.origin}/watch/player/${m.videoId}?t=${m.seconds}`;
                        void navigator.clipboard?.writeText(url);
                        setCopiedId(m.id);
                        window.setTimeout(() => setCopiedId(null), 1500);
                      }}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-white/15 text-neutral-300 hover:bg-white/15"
                      aria-label="Copy timestamp link"
                    >
                      {copiedId === m.id ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSavedMoment(m.id)}
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-white/15 text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                      aria-label="Delete saved moment"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  defaultValue={m.note ?? ""}
                  onBlur={(e) => updateSavedMomentNote(m.id, e.target.value)}
                  maxLength={80}
                  placeholder={
                    isId
                      ? "Tambah catatan (mis. Carmen ketawa ngakak)..."
                      : "Add note (e.g. Carmen cracking up)..."
                  }
                  aria-label={isId ? "Catatan momen" : "Moment note"}
                  className="w-full rounded border border-white/10 bg-black/50 px-2.5 py-1 text-[11px] text-neutral-200 placeholder:text-neutral-500 outline-none focus:border-white/40"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
