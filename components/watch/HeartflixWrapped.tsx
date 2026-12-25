"use client";

import React, { useMemo } from "react";
import { Award, Download, Sparkles } from "lucide-react";
import { useWatch } from "./WatchContext";

export function HeartflixWrapped() {
  const {
    series,
    episodes,
    watchHistory,
    continueWatching,
    activeProfileId,
    getProfileDisplay,
    likedShorts,
  } = useWatch();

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

    const missions = [
      {
        id: "first-watch",
        title: "First Play",
        desc: "Tonton episode pertamamu",
        cur: Math.min(1, watchHistory.length),
        target: 1,
      },
      {
        id: "binge-10",
        title: "S2U Binge Watcher",
        desc: "Selesaikan 10 episode",
        cur: Math.min(10, watchHistory.length),
        target: 10,
      },
      {
        id: "vlogs-5",
        title: "Travel Buddy",
        desc: "Tonton 5 Holiday / Member Vlogs",
        cur: Math.min(5, vlogsWatched),
        target: 5,
      },
      {
        id: "s2cret-done",
        title: "S2cret Keeper",
        desc: "Tamatkan S2cret Diary",
        cur: s2cretWatched,
        target: Math.max(1, s2cret?.episodes.length ?? 12),
      },
      {
        id: "shorts-lover",
        title: "Shorts Fan",
        desc: "Like 5 Hearts2Hearts Shorts",
        cur: Math.min(5, likedShorts.length),
        target: 5,
      },
    ];

    return {
      totalHours,
      watchedCount: watchHistory.length,
      topSeriesTitle: topSeriesObj?.title ?? "Hearts2Hearts",
      topSeriesPct,
      topMember,
      missions,
    };
  }, [watchHistory, continueWatching, episodes, series, activeProfileId, activeProfile.name, likedShorts.length]);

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
    drawCard(1330, "Badges Earned", `${stats.missions.filter((m) => m.cur >= m.target).length}/${stats.missions.length}`, "S2U Marathon Stamp Card");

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
    <section className="mb-6 grid gap-4 lg:grid-cols-12">
      {/* Heartflix Wrapped Story Card */}
      <div className="flex flex-col justify-between rounded-xl border border-white/10 bg-gradient-to-br from-[#2a0c10] via-[#1a1a1a] to-[#141414] p-5 lg:col-span-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#e50914] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Heartflix Wrapped
          </p>
          <h2 className="mt-1 text-xl font-bold text-white">
            Statistik Tontonan {activeProfile.name}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <div className="rounded-lg border border-white/10 bg-black/40 p-3">
              <p className="text-[10px] font-bold text-neutral-400 uppercase">Watch Time</p>
              <p className="mt-0.5 text-2xl font-black text-white">{stats.totalHours}h</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/40 p-3">
              <p className="text-[10px] font-bold text-neutral-400 uppercase">Completed</p>
              <p className="mt-0.5 text-2xl font-black text-white">{stats.watchedCount}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/40 p-3">
              <p className="text-[10px] font-bold text-neutral-400 uppercase">Top Member</p>
              <p className="mt-0.5 truncate text-base font-bold text-amber-300">{stats.topMember}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-black/40 p-3">
              <p className="text-[10px] font-bold text-neutral-400 uppercase">Top Series</p>
              <p className="mt-0.5 truncate text-base font-bold text-sky-300">{stats.topSeriesPct}%</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDownloadWrapped}
          className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded bg-white py-2.5 text-xs font-bold text-black transition hover:bg-neutral-200"
        >
          <Download className="h-3.5 w-3.5" />
          Download Story PNG (9:16)
        </button>
      </div>

      {/* S2U Stamp Card / Marathon Missions */}
      <div className="rounded-xl border border-white/10 bg-[#1a1a1a] p-5 lg:col-span-7">
        <div className="flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-sm font-bold text-white">
            <Award className="h-4 w-4 text-amber-400" />
            S2U Stamp Card &amp; Misi Marathon
          </p>
          <span className="font-mono text-xs font-bold text-emerald-400">
            {stats.missions.filter((m) => m.cur >= m.target).length}/{stats.missions.length} Unlocked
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
  );
}
