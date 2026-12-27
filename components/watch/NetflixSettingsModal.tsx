"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Check,
  Copy,
  Cpu,
  Database,
  Download,
  Globe,
  Keyboard,
  LayoutGrid,
  PlayCircle,
  SlidersHorizontal,
  Sparkles,
  Subtitles,
  Trash2,
  Upload,
  UserRound,
  Users,
  X,
  Zap,
} from "lucide-react";
import { compressProfilePhotoFile } from "@/lib/watch/profile-storage";
import { useAppState } from "@/components/providers/AppStateProvider";
import {
  H2H_SUBTITLE_LOGO_SRC,
  H2HVideoCornerBadge,
  NetflixSubtitleOverlay,
} from "./NetflixSubtitleOverlay";
import { SUBTITLE_LANG_OPTIONS } from "./useNetflixCaptions";
import { useWatch } from "./WatchContext";

type SettingsSection =
  | "playback"
  | "subtitles"
  | "appearance"
  | "performance"
  | "profile"
  | "shortcuts"
  | "data";

const QUALITY_OPTIONS = [
  { code: "auto", labelId: "Otomatis (Sesuai Koneksi)", labelEn: "Auto (Adaptive)" },
  { code: "hd2160", labelId: "Ultra HD 4K (2160p)", labelEn: "Ultra HD 4K (2160p)" },
  { code: "hd1440", labelId: "QHD (1440p)", labelEn: "QHD (1440p)" },
  { code: "hd1080", labelId: "Full HD (1080p)", labelEn: "Full HD (1080p)" },
  { code: "hd720", labelId: "HD Hemat Kuota (720p)", labelEn: "HD Data Saver (720p)" },
  { code: "large", labelId: "SD Super Hemat (480p)", labelEn: "SD Low Bandwidth (480p)" },
];

const SPEED_OPTIONS = [0.75, 1, 1.25, 1.5, 2];

function NetflixToggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[4px] border border-white/10 bg-[#1c1c1c] px-4 py-3 transition hover:border-white/25">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">{label}</p>
        {description && (
          <p className="mt-0.5 text-xs text-neutral-400">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
          checked ? "bg-[#e50914]" : "bg-neutral-600"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </label>
  );
}

export function NetflixSettingsModal() {
  const {
    settingsOpen,
    setSettingsOpen,
    settings,
    updateSettings,
    effectiveEcoMode,
    hardwareProfile,
    activeProfileId,
    getProfileDisplay,
    updateCustomProfile,
    setShowProfilePicker,
    myList,
    continueWatching,
    watchHistory,
    exportBackupJson,
    importBackupJson,
    clearWatchHistory,
    clearMyList,
  } = useWatch();
  const { resolvedLanguage, setLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  const [section, setSection] = useState<SettingsSection>("playback");
  const [backupText, setBackupText] = useState("");
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const [confirmClear, setConfirmClear] = useState<"history" | "mylist" | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [settingsOpen, setSettingsOpen]);

  if (!settingsOpen) return null;

  const activeProfile = getProfileDisplay(activeProfileId);

  const navItems: {
    id: SettingsSection;
    labelId: string;
    labelEn: string;
    icon: React.ReactNode;
  }[] = [
    { id: "playback", labelId: "Pemutaran", labelEn: "Playback", icon: <PlayCircle className="h-4 w-4" /> },
    { id: "subtitles", labelId: "Subtitel & Logo", labelEn: "Subtitles & Logo", icon: <Subtitles className="h-4 w-4" /> },
    { id: "appearance", labelId: "Tampilan UI", labelEn: "Display & UI", icon: <LayoutGrid className="h-4 w-4" /> },
    { id: "performance", labelId: "Hemat RAM & CPU", labelEn: "Performance", icon: <Cpu className="h-4 w-4" /> },
    { id: "profile", labelId: "Profil & Bahasa", labelEn: "Profile & Language", icon: <UserRound className="h-4 w-4" /> },
    { id: "shortcuts", labelId: "Pintasan", labelEn: "Shortcuts", icon: <Keyboard className="h-4 w-4" /> },
    { id: "data", labelId: "Data & Cadangan", labelEn: "Data & Backup", icon: <Database className="h-4 w-4" /> },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isId ? "Pengaturan Heartflix" : "Heartflix Settings"}
      onClick={() => setSettingsOpen(false)}
      className="fixed inset-0 z-[95] flex items-end justify-center bg-black/80 p-0 sm:items-center sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="heartflix-pop-in flex h-[90dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-xl border border-white/15 bg-[#141414] text-white shadow-[0_24px_80px_rgba(0,0,0,0.95)] sm:h-[640px] sm:max-h-[88dvh] sm:rounded-[6px]"
      >
        {/* Top Netflix Settings Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#181818] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-5 w-5 text-[#e50914]" />
            <div>
              <h2 className="text-lg font-bold tracking-tight text-white">
                {isId ? "Pengaturan Heartflix" : "Heartflix Settings"}
              </h2>
              <p className="text-xs text-neutral-400">
                {isId
                  ? `Profil aktif: ${activeProfile.name} · Tersimpan otomatis di perangkat`
                  : `Active profile: ${activeProfile.name} · Saved automatically`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSettingsOpen(false)}
            aria-label={isId ? "Tutup pengaturan" : "Close settings"}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-black"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body: Left Sidebar (Desktop) / Top Scrollable Tabs (Mobile) + Right Content */}
        <div className="flex min-h-0 flex-1 flex-col sm:flex-row">
          <nav className="flex shrink-0 gap-1.5 overflow-x-auto border-b border-white/10 bg-[#161616] p-3 [scrollbar-width:none] sm:w-56 sm:flex-col sm:border-r sm:border-b-0 sm:p-3.5 [&::-webkit-scrollbar]:hidden">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setConfirmClear(null);
                  }}
                  className={`flex shrink-0 cursor-pointer items-center gap-2.5 rounded-[4px] px-3 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                    active
                      ? "bg-[#e50914] text-white"
                      : "text-neutral-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.icon}
                  <span className="whitespace-nowrap">
                    {isId ? item.labelId : item.labelEn}
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-6">
            {/* 1. PLAYBACK SETTINGS */}
            {section === "playback" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {isId ? "Pengaturan Pemutaran" : "Playback Settings"}
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    {isId
                      ? "Atur autoplay, resolusi bawaan, kecepatan, dan loncat detik."
                      : "Control autoplay, default quality, playback speed, and skip step."}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <NetflixToggle
                    checked={settings.autoplayNext}
                    onChange={(v) => updateSettings({ autoplayNext: v })}
                    label={isId ? "Putar episode berikutnya otomatis" : "Autoplay next episode"}
                    description={
                      isId
                        ? "Langsung lanjut ke episode selanjutnya saat video selesai."
                        : "Automatically play the next episode in a series."
                    }
                  />
                  <NetflixToggle
                    checked={settings.heroPreview}
                    onChange={(v) => updateSettings({ heroPreview: v })}
                    label={isId ? "Pratinjau video di banner atas" : "Autoplay hero previews"}
                    description={
                      isId
                        ? "Matikan untuk menghemat RAM & CPU di laptop lama."
                        : "Turn off to save RAM & CPU on older laptops."
                    }
                  />
                  <NetflixToggle
                    checked={settings.hoverPreview}
                    onChange={(v) => updateSettings({ hoverPreview: v })}
                    label={isId ? "Pratinjau saat sorot kartu" : "Autoplay previews while browsing"}
                    description={
                      isId
                        ? "Menampilkan pratinjau cepat saat menyorot atau mengetuk kartu."
                        : "Show quick mini previews when hovering or tapping titles."
                    }
                  />
                  <NetflixToggle
                    checked={settings.skipIntro}
                    onChange={(v) => updateSettings({ skipIntro: v })}
                    label={isId ? "Lewati animasi pembuka Heartflix" : "Skip Heartflix startup intro"}
                    description={
                      isId
                        ? "Langsung masuk ke beranda lebih cepat setiap buka aplikasi."
                        : "Jump straight into browsing on launch."
                    }
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                  <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-3.5">
                    <p className="text-xs font-bold text-neutral-300">
                      {isId ? "Resolusi Video Default" : "Default Video Quality"}
                    </p>
                    <select
                      value={settings.preferredQuality}
                      onChange={(e) => updateSettings({ preferredQuality: e.target.value })}
                      className="mt-2 w-full rounded-[4px] border border-white/20 bg-[#141414] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-white"
                    >
                      {QUALITY_OPTIONS.map((q) => (
                        <option key={q.code} value={q.code}>
                          {isId ? q.labelId : q.labelEn}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-3.5">
                    <p className="text-xs font-bold text-neutral-300">
                      {isId ? "Kecepatan & Loncat Detik" : "Default Speed & Skip"}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {SPEED_OPTIONS.map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => updateSettings({ defaultSpeed: sp })}
                          className={`cursor-pointer rounded-[3px] px-2 py-1 text-xs font-bold transition ${
                            settings.defaultSpeed === sp
                              ? "bg-white text-black"
                              : "bg-white/10 text-neutral-300 hover:bg-white/20"
                          }`}
                        >
                          {sp}x
                        </button>
                      ))}
                      <span className="mx-1 text-neutral-600">|</span>
                      {([10, 15] as const).map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => updateSettings({ skipSeconds: sec })}
                          className={`cursor-pointer rounded-[3px] px-2 py-1 text-xs font-bold transition ${
                            settings.skipSeconds === sec
                              ? "bg-[#e50914] text-white"
                              : "bg-white/10 text-neutral-300 hover:bg-white/20"
                          }`}
                        >
                          ±{sec}s
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. SUBTITLE APPEARANCE + H2H SPECIAL BITBLAST SERIF & CORNER LOGO */}
            {section === "subtitles" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {isId ? "Subtitel & Logo H2H Video" : "Subtitle Appearance & H2H Video Logo"}
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    {isId
                      ? "Pilih gaya klasik Netflix Sans atau edisi H2H Spesial (kotak putih, teks hitam, Bitblast Serif Regular + logo H2H)."
                      : "Choose classic Netflix Sans styles or the H2H Special white card with Bitblast Serif Regular & tilted H2H logo."}
                  </p>
                </div>

                {/* Live Interactive Video + Subtitle Preview Box */}
                <div className="relative flex h-40 items-end justify-center overflow-hidden rounded-[6px] border border-white/15 bg-gradient-to-br from-[#2d1218] via-[#1b1b1b] to-[#0f172a] p-5">
                  <span className="absolute top-2.5 left-3 rounded bg-black/50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-neutral-300 uppercase">
                    {isId ? "Pratinjau Live Video" : "Live Video Preview"}
                  </span>
                  <H2HVideoCornerBadge compact className="top-2.5 right-3" />
                  <NetflixSubtitleOverlay
                    lines={[
                      isId
                        ? "Halo S2U! Selamat datang di Heartflix."
                        : "Hello S2U! Welcome to Heartflix.",
                    ]}
                    size={settings.subtitleSize}
                    styleMode={settings.subtitleStyle}
                    className="w-full"
                  />
                </div>

                {/* 4 Subtitle Styles including H2H Special Bitblast Serif */}
                <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4">
                  <p className="text-xs font-bold text-neutral-300">
                    {isId ? "Gaya Subtitel" : "Subtitle Style"}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: "shadow", labelId: "Netflix Klasik", labelEn: "Netflix Classic", sub: "Netflix Sans" },
                        { id: "box", labelId: "Kotak Hitam", labelEn: "Dark Box", sub: "Netflix Sans" },
                        { id: "outline", labelId: "Garis Tepi", labelEn: "Crisp Outline", sub: "Netflix Sans" },
                        { id: "h2h-special", labelId: "H2H Spesial", labelEn: "H2H Special", sub: "Bitblast Serif + Logo" },
                      ] as const
                    ).map((st) => {
                      const active = settings.subtitleStyle === st.id;
                      const isSpecial = st.id === "h2h-special";
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => updateSettings({ subtitleStyle: st.id })}
                          className={`relative flex cursor-pointer items-center justify-between gap-2 rounded-[6px] border px-3 py-2.5 text-left transition ${
                            isSpecial
                              ? active
                                ? "border-[#a3daff] bg-white text-[#111111] shadow-md"
                                : "border-white/25 bg-white/10 text-white hover:bg-white/20"
                              : active
                                ? "border-white bg-white text-black"
                                : "border-white/10 bg-white/5 text-neutral-200 hover:border-white/30"
                          }`}
                        >
                          <div className="min-w-0">
                            <p className={`text-xs font-bold ${isSpecial ? "hf-sub-bitblast text-sm" : ""}`}>
                              {isId ? st.labelId : st.labelEn}
                            </p>
                            <p
                              className={`text-[10px] ${
                                active ? (isSpecial ? "text-neutral-600" : "text-neutral-700") : "text-neutral-400"
                              }`}
                            >
                              {st.sub}
                            </p>
                          </div>
                          {isSpecial && (
                            <img
                              src={H2H_SUBTITLE_LOGO_SRC}
                              alt=""
                              className="h-5 w-auto shrink-0 rotate-[12deg]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Persistent Corner H2H PNG Logo Toggle */}
                <NetflixToggle
                  checked={settings.showVideoLogo}
                  onChange={(v) => updateSettings({ showVideoLogo: v })}
                  label={isId ? "Tampilkan Logo PNG H2H di Pojok Kanan Video" : "Show Tilted H2H PNG Logo in Video Corner"}
                  description={
                    isId
                      ? "Logo H2H biru langit miring ke kanan tampil konsisten di setiap video & pratinjau."
                      : "Displays the signature tilted sky-blue H2H badge on every video and preview."
                  }
                />

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4">
                    <p className="text-xs font-bold text-neutral-300">
                      {isId ? "Bahasa Subtitel Default" : "Default Subtitle Language"}
                    </p>
                    <select
                      value={settings.captionLang || "auto"}
                      onChange={(e) => updateSettings({ captionLang: e.target.value })}
                      className="mt-2 w-full rounded-[4px] border border-white/20 bg-[#141414] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-white"
                    >
                      <option value="auto">{isId ? "Otomatis (Ikuti Bahasa Web)" : "Auto (Match UI Language)"}</option>
                      <option value="off">{isId ? "Nonaktif" : "Off"}</option>
                      {SUBTITLE_LANG_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4">
                    <p className="text-xs font-bold text-neutral-300">
                      {isId ? "Ukuran Teks Subtitel" : "Subtitle Text Size"}
                    </p>
                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: "small", labelId: "Kecil", labelEn: "Small" },
                          { id: "medium", labelId: "Sedang", labelEn: "Medium" },
                          { id: "large", labelId: "Besar", labelEn: "Large" },
                        ] as const
                      ).map((sz) => (
                        <button
                          key={sz.id}
                          type="button"
                          onClick={() => updateSettings({ subtitleSize: sz.id })}
                          className={`cursor-pointer rounded-[4px] py-2 text-xs font-bold transition ${
                            settings.subtitleSize === sz.id
                              ? "bg-white text-black"
                              : "bg-white/10 text-neutral-300 hover:bg-white/20"
                          }`}
                        >
                          {isId ? sz.labelId : sz.labelEn}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2.5 DISPLAY & UI PREFERENCES */}
            {section === "appearance" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {isId ? "Tampilan & Pengalaman UI Netflix" : "Netflix Display & UI Preferences"}
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    {isId
                      ? "Atur kepadatan grid Daftar Saya, badge skor global, dan kontrol layar sentuh."
                      : "Customize My List grid density, global rating badges, and touch gestures."}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <NetflixToggle
                    checked={settings.showMatchScores}
                    onChange={(v) => updateSettings({ showMatchScores: v })}
                    label={isId ? "Tampilkan Skor Cocok & Rating Global" : "Show Match % & Global Ratings"}
                    description={
                      isId
                        ? "Menampilkan persentase cocok dan skor bintang dari voting S2U di serial & episode."
                        : "Displays Netflix-style match percentage and star rating across series and episodes."
                    }
                  />
                  <NetflixToggle
                    checked={settings.doubleTapSeek}
                    onChange={(v) => updateSettings({ doubleTapSeek: v })}
                    label={isId ? "Ketuk 2x untuk Loncat Detik di HP" : "Double-Tap Seek on Mobile"}
                    description={
                      isId
                        ? "Ketuk dua kali kiri/kanan layar saat menonton untuk mundur atau maju cepat."
                        : "Double-tap left or right edge in player to skip backward or forward."
                    }
                  />
                </div>

                <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-neutral-300">
                    <Sparkles className="h-3.5 w-3.5 text-[#e50914]" />
                    {isId ? "Kepadatan Grid Daftar Saya" : "My List Grid Density"}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => updateSettings({ gridDensity: "comfortable" })}
                      className={`cursor-pointer rounded-[4px] py-2.5 text-xs font-bold transition ${
                        settings.gridDensity === "comfortable"
                          ? "bg-white text-black"
                          : "bg-white/10 text-neutral-300 hover:bg-white/20"
                      }`}
                    >
                      {isId ? "Nyaman (Standar Netflix)" : "Comfortable (Netflix Default)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSettings({ gridDensity: "compact" })}
                      className={`cursor-pointer rounded-[4px] py-2.5 text-xs font-bold transition ${
                        settings.gridDensity === "compact"
                          ? "bg-white text-black"
                          : "bg-white/10 text-neutral-300 hover:bg-white/20"
                      }`}
                    >
                      {isId ? "Padat (Lebih Banyak Kartu)" : "Compact (More Cards)"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 5.5 KEYBOARD & TV SHORTCUTS */}
            {section === "shortcuts" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {isId ? "Pintasan Keyboard & Remote TV" : "Keyboard & TV Remote Shortcuts"}
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    {isId
                      ? "Navigasi cepat di laptop, PC desktop, dan Google TV."
                      : "Quick controls for desktop browsers, Windows app, and Google TV."}
                  </p>
                </div>

                <div className="divide-y divide-white/10 overflow-hidden rounded-[6px] border border-white/10 bg-[#1c1c1c]">
                  {[
                    { keys: "Space / K", descId: "Putar / Jeda video", descEn: "Play / Pause playback" },
                    { keys: "← / J", descId: `Mundur ${settings.skipSeconds} detik`, descEn: `Rewind ${settings.skipSeconds} seconds` },
                    { keys: "→ / L", descId: `Maju ${settings.skipSeconds} detik`, descEn: `Forward ${settings.skipSeconds} seconds` },
                    { keys: "M", descId: "Bisukan / Bunyikan suara", descEn: "Mute / Unmute audio" },
                    { keys: "F", descId: "Layar penuh (Fullscreen)", descEn: "Toggle Fullscreen" },
                    { keys: "/", descId: "Buka Pencarian Heartflix", descEn: "Open Heartflix Search" },
                    { keys: "Esc", descId: "Tutup menu / Keluar player", descEn: "Close menu / Exit player" },
                  ].map((row) => (
                    <div
                      key={row.keys}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs"
                    >
                      <span className="text-neutral-200">
                        {isId ? row.descId : row.descEn}
                      </span>
                      <kbd className="rounded-[4px] border border-white/25 bg-[#141414] px-2.5 py-1 text-[11px] font-bold text-white">
                        {row.keys}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. PERFORMANCE / OLD LAPTOP ECO MODE */}
            {section === "performance" && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {isId ? "Mode Hemat RAM & CPU (Laptop Lama)" : "Low-RAM & CPU Performance Mode"}
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-400">
                      {isId
                        ? "Meringankan Chrome, browser lain, aplikasi PC (.exe), dan HP kentang."
                        : "Drastically lowers RAM & CPU usage on older laptops, browsers, and mobile."}
                    </p>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                      effectiveEcoMode
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                        : "bg-white/10 text-neutral-300"
                    }`}
                  >
                    <Zap className="h-3.5 w-3.5" />
                    {effectiveEcoMode
                      ? isId
                        ? "Hemat Aktif"
                        : "Eco Active"
                      : isId
                        ? "Mode Penuh"
                        : "Full Mode"}
                  </span>
                </div>

                {/* Hardware Detection Banner */}
                <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4 text-xs text-neutral-300">
                  <p className="font-bold text-white">
                    {isId ? "Info Perangkat Terdeteksi" : "Detected Hardware"}
                  </p>
                  <p className="mt-1">
                    CPU: <strong className="text-white">{hardwareProfile.cores} threads</strong>
                    {hardwareProfile.memoryGb !== null && (
                      <>
                        {" · "}RAM:{" "}
                        <strong className="text-white">~{hardwareProfile.memoryGb} GB</strong>
                      </>
                    )}
                    {" · "}
                    {hardwareProfile.isLowSpec
                      ? isId
                        ? "Disarankan pakai Mode Hemat"
                        : "Eco Mode recommended"
                      : isId
                        ? "Perangkat kuat (Eco opsional)"
                        : "Capable device (Eco optional)"}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {(
                    [
                      {
                        id: "auto",
                        titleId: "Otomatis",
                        titleEn: "Auto",
                        descId: "Aktif otomatis di laptop RAM ≤4GB / CPU ≤4 core.",
                        descEn: "Enables automatically on ≤4GB RAM / ≤4-core devices.",
                      },
                      {
                        id: "on",
                        titleId: "Super Ringan (ON)",
                        titleEn: "Always Eco (ON)",
                        descId: "Matikan video banner/hover & blur berat. Hemat 50%+ RAM.",
                        descEn: "Disables background iframes & heavy blurs. Saves 50%+ RAM.",
                      },
                      {
                        id: "off",
                        titleId: "Sinematik Penuh",
                        titleEn: "Full Cinema (OFF)",
                        descId: "Semua pratinjau video & animasi aktif penuh.",
                        descEn: "All auto-playing video previews and effects enabled.",
                      },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => updateSettings({ ecoMode: mode.id })}
                      className={`cursor-pointer rounded-[4px] border p-3.5 text-left transition ${
                        settings.ecoMode === mode.id
                          ? "border-[#e50914] bg-[#e50914]/15"
                          : "border-white/10 bg-[#1c1c1c] hover:border-white/30"
                      }`}
                    >
                      <p className="text-sm font-bold text-white">
                        {isId ? mode.titleId : mode.titleEn}
                      </p>
                      <p className="mt-1 text-[11px] leading-relaxed text-neutral-400">
                        {isId ? mode.descId : mode.descEn}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 4. PROFILE & LANGUAGE */}
            {section === "profile" && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-white">
                  {isId ? "Profil & Bahasa Tampilan" : "Profile & Display Language"}
                </h3>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4">
                  <div className="flex items-center gap-3.5">
                    <div className="h-14 w-14 overflow-hidden rounded-[4px] bg-gradient-to-br from-[#e50914] to-[#831010]">
                      {activeProfile.avatarUrl ? (
                        <img
                          src={activeProfile.avatarUrl}
                          alt={activeProfile.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-sm font-bold text-white">
                          S2U
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{activeProfile.name}</p>
                      <p className="text-xs text-neutral-400">
                        {isId ? "Foto kustom tersimpan aman di perangkatmu" : "Custom avatar stored locally on your device"}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-white px-3.5 py-2 text-xs font-bold text-black hover:bg-neutral-200"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      {isId ? "Ganti Foto" : "Change Photo"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSettingsOpen(false);
                        setShowProfilePicker(true);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-white/25 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                    >
                      <Users className="h-3.5 w-3.5" />
                      {isId ? "Ganti Profil" : "Switch Profile"}
                    </button>
                  </div>
                  <input
                    ref={photoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (!file) return;
                      try {
                        const dataUrl = await compressProfilePhotoFile(file, 320);
                        updateCustomProfile(activeProfileId, { avatarDataUrl: dataUrl });
                      } catch {
                        // ignore
                      }
                    }}
                  />
                </div>

                <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-neutral-300">
                    <Globe className="h-3.5 w-3.5 text-[#e50914]" />
                    {isId ? "Bahasa Antarmuka" : "Interface Language"}
                  </p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setLanguage("id")}
                      className={`cursor-pointer rounded-[4px] py-2.5 text-xs font-bold transition ${
                        resolvedLanguage === "id"
                          ? "bg-white text-black"
                          : "bg-white/10 text-neutral-300 hover:bg-white/20"
                      }`}
                    >
                      Bahasa Indonesia
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage("en")}
                      className={`cursor-pointer rounded-[4px] py-2.5 text-xs font-bold transition ${
                        resolvedLanguage === "en"
                          ? "bg-white text-black"
                          : "bg-white/10 text-neutral-300 hover:bg-white/20"
                      }`}
                    >
                      English
                    </button>
                  </div>
                </div>

                <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4">
                  <p className="text-xs font-bold text-neutral-300">
                    {isId ? "Aplikasi Desktop & Android" : "Desktop & Android Apps"}
                  </p>
                  <p className="mt-1 text-xs text-neutral-400">
                    {isId
                      ? "Unduh versi terbaru Heartflix untuk Windows (.exe), Android & Google TV (.apk)."
                      : "Download the latest Heartflix installer for Windows (.exe) and Android / Google TV (.apk)."}
                  </p>
                  <Link
                    href="/watch/download"
                    onClick={() => setSettingsOpen(false)}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-[4px] bg-[#e50914] px-4 py-2 text-xs font-bold text-white hover:bg-[#f40612]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {isId ? "Buka Halaman Unduh" : "Open Downloads"}
                  </Link>
                </div>
              </div>
            )}

            {/* 5. DATA & BACKUP */}
            {section === "data" && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    {isId ? "Data, Cadangan & Sinkronisasi" : "Data, Backup & Reset"}
                  </h3>
                  <p className="mt-0.5 text-xs text-neutral-400">
                    {myList.length} {isId ? "di Daftar Saya" : "in My List"} ·{" "}
                    {continueWatching.length} {isId ? "lanjut menonton" : "in progress"} ·{" "}
                    {watchHistory.length} {isId ? "riwayat selesai" : "completed"}
                  </p>
                </div>

                <div className="rounded-[4px] border border-white/10 bg-[#1c1c1c] p-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const raw = exportBackupJson();
                        setBackupText(raw);
                        const blob = new Blob([raw], { type: "application/json" });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `heartflix-backup-${new Date().toISOString().slice(0, 10)}.json`;
                        a.click();
                        URL.revokeObjectURL(url);
                        setBackupMsg(isId ? "File cadangan JSON diunduh." : "Backup JSON downloaded.");
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-white px-3.5 py-2 text-xs font-bold text-black hover:bg-neutral-200"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {isId ? "Unduh Cadangan JSON" : "Download JSON"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const raw = exportBackupJson();
                        setBackupText(raw);
                        void navigator.clipboard?.writeText(raw);
                        setCopiedBackup(true);
                        setBackupMsg(isId ? "Kode cadangan disalin." : "Backup copied to clipboard.");
                        window.setTimeout(() => setCopiedBackup(false), 1800);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      {copiedBackup ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedBackup ? (isId ? "Disalin" : "Copied") : isId ? "Salin Kode" : "Copy Code"}
                    </button>
                  </div>

                  <textarea
                    value={backupText}
                    onChange={(e) => setBackupText(e.target.value)}
                    placeholder={isId ? "Tempel kode JSON cadangan di sini..." : "Paste JSON backup here to restore..."}
                    rows={4}
                    className="mt-3 w-full rounded-[4px] border border-white/15 bg-black/60 p-2.5 text-xs text-neutral-200 outline-none focus:border-white/50"
                  />

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const res = importBackupJson(backupText);
                        setBackupMsg(res.message);
                      }}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-[#e50914] px-4 py-2 text-xs font-bold text-white hover:bg-[#f40612]"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {isId ? "Pulihkan Cadangan" : "Restore Backup"}
                    </button>
                    {backupMsg && (
                      <span className="text-xs font-semibold text-emerald-400">{backupMsg}</span>
                    )}
                  </div>
                </div>

                {/* Danger zone: Clear History / Clear My List */}
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (confirmClear === "history") {
                        clearWatchHistory();
                        setConfirmClear(null);
                        setBackupMsg(isId ? "Riwayat tontonan dibersihkan." : "Watch history cleared.");
                      } else {
                        setConfirmClear("history");
                      }
                    }}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-white/15 bg-[#1c1c1c] px-4 py-2.5 text-xs font-semibold text-neutral-200 transition hover:border-red-500/60 hover:bg-red-500/15 hover:text-red-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {confirmClear === "history"
                      ? isId
                        ? "Klik lagi untuk konfirmasi hapus riwayat"
                        : "Click again to confirm clear history"
                      : isId
                        ? "Hapus Riwayat Tontonan"
                        : "Clear Watch History"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirmClear === "mylist") {
                        clearMyList();
                        setConfirmClear(null);
                        setBackupMsg(isId ? "Daftar Saya dikosongkan." : "My List cleared.");
                      } else {
                        setConfirmClear("mylist");
                      }
                    }}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-[4px] border border-white/15 bg-[#1c1c1c] px-4 py-2.5 text-xs font-semibold text-neutral-200 transition hover:border-red-500/60 hover:bg-red-500/15 hover:text-red-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {confirmClear === "mylist"
                      ? isId
                        ? "Klik lagi untuk konfirmasi kosongkan Daftar Saya"
                        : "Click again to confirm clear My List"
                      : isId
                        ? "Kosongkan Daftar Saya"
                        : "Clear My List"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
