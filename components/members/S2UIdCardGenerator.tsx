"use client";

import React, { useRef, useState } from "react";
import { Download, IdCard, Sparkles } from "lucide-react";
import { MEMBERS } from "@/lib/data/members";
import { useAppState } from "@/components/providers/AppStateProvider";

export function S2UIdCardGenerator() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const [fanName, setFanName] = useState("S2U");
  const [biasId, setBiasId] = useState(MEMBERS[1]?.id ?? MEMBERS[0].id);
  const [joinDate, setJoinDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [downloading, setDownloading] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const bias = MEMBERS.find((m) => m.id === biasId) ?? MEMBERS[0];
  const memberNo = String(
    Math.abs(
      (fanName || "S2U")
        .split("")
        .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 2025),
    ) % 999999,
  ).padStart(6, "0");

  const handleDownloadPng = () => {
    setDownloading(true);
    try {
      const w = 1000;
      const h = 620;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Frutiger Aero Sky Blue -> Lemon Tang pastel gradient
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#E0F2FE");
      bg.addColorStop(0.5, "#FFFFFF");
      bg.addColorStop(1, "#FEF9C3");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft accent orbs
      const orb1 = ctx.createRadialGradient(840, 110, 20, 840, 110, 260);
      orb1.addColorStop(0, `${bias.accentHex}55`);
      orb1.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = orb1;
      ctx.fillRect(0, 0, w, h);

      const orb2 = ctx.createRadialGradient(140, 520, 20, 140, 520, 240);
      orb2.addColorStop(0, "rgba(56,189,248,0.35)");
      orb2.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = orb2;
      ctx.fillRect(0, 0, w, h);

      // Card inner border
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 24, w - 48, h - 48);

      // Accent top bar
      ctx.fillStyle = bias.accentHex;
      ctx.fillRect(64, 68, 120, 8);

      // Header text
      ctx.fillStyle = "#0284C7";
      ctx.font = "bold 22px system-ui, sans-serif";
      ctx.fillText("HEARTS2HEARTS · OFFICIAL FAN CARD", 64, 114);

      ctx.fillStyle = "#162442";
      ctx.font = "bold 52px system-ui, sans-serif";
      ctx.fillText("S2U DIGITAL ID", 64, 176);

      // Right emoji badge circle
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(830, 195, 78, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = bias.accentHex;
      ctx.lineWidth = 8;
      ctx.stroke();

      ctx.font = "74px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(bias.emoji, 830, 200);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      // Member name fields
      ctx.fillStyle = "#64748B";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText("MEMBER NAME", 64, 268);
      ctx.fillStyle = "#162442";
      ctx.font = "bold 46px system-ui, sans-serif";
      ctx.fillText((fanName.trim() || "S2U").slice(0, 22), 64, 322);

      ctx.fillStyle = "#64748B";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText("BIAS", 64, 396);
      ctx.fillStyle = "#162442";
      ctx.font = "bold 32px system-ui, sans-serif";
      ctx.fillText(`${bias.name} (${bias.koreanName})`, 64, 438);

      ctx.fillStyle = "#64748B";
      ctx.font = "bold 18px system-ui, sans-serif";
      ctx.fillText("JOINED", 460, 396);
      ctx.fillStyle = "#162442";
      ctx.font = "bold 32px monospace";
      ctx.fillText(joinDate, 460, 438);

      // Footer
      ctx.strokeStyle = "rgba(22,36,66,0.12)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 496);
      ctx.lineTo(w - 64, 496);
      ctx.stroke();

      ctx.fillStyle = "#475569";
      ctx.font = "bold 20px monospace";
      ctx.fillText(`NO. S2U-${memberNo}`, 64, 542);
      ctx.fillStyle = "#0284C7";
      ctx.font = "bold 20px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText("h2hweb.vercel.app · 하츄", w - 64, 542);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `S2U-ID-${(fanName.trim() || "member").replace(/[^a-z0-9-_]+/gi, "-")}.png`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      id="s2u-id-generator"
      className="glass-card rounded-[2.25rem] p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-[11px] font-extrabold text-sky-800">
            <IdCard className="h-3.5 w-3.5" />
            {isId ? "KARTU ANGGOTA S2U" : "S2U DIGITAL ID CARD"}
          </span>
          <h2 className="font-display mt-2 text-2xl font-bold text-[#162442] sm:text-3xl">
            {isId ? "Buat Kartu S2U Digitalmu" : "Generate Your S2U Membership Card"}
          </h2>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          {isId ? "Tersimpan lokal & siap diunduh PNG" : "Generated locally · Download as PNG"}
        </span>
      </div>

      <div className="mt-6 grid items-center gap-7 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-4 lg:col-span-5">
          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-slate-600 uppercase">
              {isId ? "Nama Panggilan" : "Display Name"}
            </span>
            <input
              type="text"
              value={fanName}
              maxLength={22}
              onChange={(e) => setFanName(e.target.value)}
              placeholder="S2U Name"
              className="w-full rounded-2xl border border-white bg-white/90 px-4 py-2.5 text-sm font-bold text-[#162442] shadow-xs outline-none focus:ring-2 focus:ring-sky-400"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-slate-600 uppercase">
              {isId ? "Pilih Bias" : "Select Bias"}
            </span>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2">
              {MEMBERS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setBiasId(m.id)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                    m.id === bias.id
                      ? "border-sky-400 bg-white text-[#162442] shadow-sm ring-2 ring-sky-200"
                      : "border-white bg-white/65 text-slate-700 hover:bg-white"
                  }`}
                >
                  <span>{m.emoji}</span>
                  <span className="truncate">{m.name}</span>
                </button>
              ))}
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-extrabold text-slate-600 uppercase">
              {isId ? "Tanggal Gabung S2U" : "Join Date"}
            </span>
            <input
              type="date"
              value={joinDate}
              onChange={(e) => setJoinDate(e.target.value)}
              className="w-full rounded-2xl border border-white bg-white/90 px-4 py-2.5 font-mono text-sm font-bold text-[#162442] shadow-xs outline-none focus:ring-2 focus:ring-sky-400"
            />
          </label>

          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={downloading}
            className="glossy-lemon-btn flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {isId ? "Unduh Kartu PNG" : "Download Card PNG"}
          </button>
        </div>

        {/* Live Frutiger Aero Card Preview */}
        <div className="lg:col-span-7">
          <div
            ref={cardRef}
            className="holo-foil relative overflow-hidden rounded-[2rem] border-4 border-white bg-gradient-to-br from-sky-100 via-white to-yellow-100 p-6 shadow-xl sm:p-8"
          >
            <div
              className="pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full opacity-35 blur-2xl"
              style={{ backgroundColor: bias.accentHex }}
            />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div>
                <div
                  className="mb-2 h-1.5 w-16 rounded-full"
                  style={{ backgroundColor: bias.accentHex }}
                />
                <p className="text-[10px] font-extrabold tracking-[0.2em] text-sky-700 uppercase">
                  Hearts2Hearts · Fan Card
                </p>
                <h3 className="font-display mt-1 text-3xl font-bold text-[#162442] sm:text-4xl">
                  S2U DIGITAL ID
                </h3>
              </div>

              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 bg-white text-3xl shadow-md sm:h-20 sm:w-20 sm:text-4xl"
                style={{ borderColor: bias.accentHex }}
              >
                {bias.emoji}
              </div>
            </div>

            <div className="relative z-10 mt-6 space-y-4">
              <div>
                <p className="text-[10px] font-extrabold tracking-widest text-slate-500 uppercase">
                  Member Name
                </p>
                <p className="font-display mt-0.5 truncate text-2xl font-bold text-[#162442] sm:text-3xl">
                  {fanName.trim() || "S2U"}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] font-extrabold tracking-widest text-slate-500 uppercase">
                    Bias
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#162442] sm:text-base">
                    {bias.name} ({bias.koreanName})
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold tracking-widest text-slate-500 uppercase">
                    Joined
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-[#162442] sm:text-base">
                    {joinDate}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-6 flex items-center justify-between border-t border-slate-900/10 pt-3.5 text-[11px] font-bold">
              <span className="font-mono text-slate-600">NO. S2U-{memberNo}</span>
              <span className="inline-flex items-center gap-1 text-sky-700">
                <Sparkles className="h-3 w-3 text-amber-500" /> h2hweb.vercel.app · 하츄
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
