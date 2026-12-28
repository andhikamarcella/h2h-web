"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Cpu,
  Download,
  ExternalLink,
  Monitor,
  Smartphone,
  Sparkles,
  Subtitles,
  ThumbsUp,
  Tv,
} from "lucide-react";
import { HEARTFLIX_DOWNLOADS } from "@/lib/watch/downloads";
import { useAppState } from "@/components/providers/AppStateProvider";

export function DownloadAppClient() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  const highlights = [
    {
      icon: <Cpu className="h-4 w-4 text-emerald-400" />,
      title: isId ? "Super Ringan & Hemat RAM" : "Ultra-Light RAM & CPU",
      desc: isId
        ? "Dioptimasi untuk laptop lama & HP dengan Mode Hemat otomatis dan cache terbatas."
        : "Tuned for older laptops & phones with Auto Eco Mode and strict memory caps.",
    },
    {
      icon: <Subtitles className="h-4 w-4 text-sky-400" />,
      title: isId ? "Subtitel H2H Spesial" : "H2H Special Subtitles",
      desc: isId
        ? "Font Netflix Sans + gaya khusus kotak putih Bitblast Serif dengan logo H2H."
        : "Pure Netflix Sans plus the white-card Bitblast Serif H2H Special subtitle edition.",
    },
    {
      icon: <ThumbsUp className="h-4 w-4 text-[#e50914]" />,
      title: isId ? "Rating 3-Pilihan Global" : "Global 3-Way Ratings",
      desc: isId
        ? "Beri Tidak Suka, Suka, atau Sangat Suka (Double Like) terhubung ke server global."
        : "Dislike, Like, or Double-Like any series or episode synced to the global server.",
    },
    {
      icon: <Sparkles className="h-4 w-4 text-amber-300" />,
      title: isId ? "742+ Episode & Shorts" : "742+ Episodes & Shorts",
      desc: isId
        ? "Semua serial resmi, Collab Indonesia, Weverse Live, dan seluruh Shorts tanpa batas."
        : "Every official series, Indonesia collabs, Weverse Live, and uncapped Shorts.",
    },
  ];

  return (
    <div className="mx-auto max-w-[1080px] px-4 pt-20 pb-24 sm:px-8 md:pt-28">
      <Link
        href="/watch"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {isId ? "Kembali ke Beranda" : "Back to Home"}
      </Link>

      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-bold tracking-wider text-[#e50914] uppercase">
          {isId ? `Versi ${HEARTFLIX_DOWNLOADS.version} · Rilis Terbaru` : `Version ${HEARTFLIX_DOWNLOADS.version} · Latest Release`}
        </p>
        <h1 className="heartflix-display mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {isId ? "Unduh Aplikasi Heartflix" : "Download Heartflix"}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-neutral-300 sm:text-base">
          {isId
            ? "Pasang aplikasi resmi Heartflix langsung dari GitHub — bukan sekadar shortcut PWA. Tersedia installer Windows (.exe) dan APK universal untuk HP Android & Google TV."
            : "Install the native Heartflix app directly from GitHub — no browser shortcut needed. Includes the Windows Setup Wizard (.exe) and universal Android & Google TV APK."}
        </p>
      </div>

      {/* Main Download Cards */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Android & Google TV APK */}
        <article className="hf-card-motion flex flex-col justify-between rounded-[6px] border border-white/10 bg-[#181818] p-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#e50914]/15 text-[#e50914]">
                <Smartphone className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Android &amp; Google TV
                </h2>
                <p className="text-xs text-neutral-400">
                  {isId
                    ? "File APK · Android 7.0+ · HP, Tablet & Google TV"
                    : "APK file · Android 7.0+ · Phones, Tablets & TV"}
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-2.5 text-sm text-neutral-300">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  1
                </span>
                <span>
                  {isId
                    ? "Ketuk tombol merah di bawah untuk mengunduh file APK."
                    : "Tap the button below to download the APK file."}
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  2
                </span>
                <span>
                  {isId
                    ? "Buka file yang sudah terunduh di notifikasi atau File Manager."
                    : "Open the downloaded file from notifications or File Manager."}
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  3
                </span>
                <span>
                  {isId ? (
                    <>
                      Izinkan &ldquo;Pasang aplikasi tidak dikenal&rdquo; jika diminta, lalu ketuk{" "}
                      <strong className="text-white">Pasang / Install</strong>.
                    </>
                  ) : (
                    <>
                      Allow &ldquo;Install unknown apps&rdquo; if asked, then tap{" "}
                      <strong className="text-white">Install</strong>.
                    </>
                  )}
                </span>
              </li>
            </ol>
          </div>

          <div className="mt-6 space-y-2.5">
            <a
              href={HEARTFLIX_DOWNLOADS.androidApkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#e50914] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#f40612] active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              {isId ? "Unduh APK (Android / Google TV)" : "Download APK (Android / TV)"}
            </a>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-400">
              <Tv className="h-3.5 w-3.5" />
              {isId
                ? "Di Google TV, buka halaman ini lewat TV Browser atau aplikasi Downloader."
                : "On Google TV, open this page in TV Browser or Downloader app."}
            </p>
          </div>
        </article>

        {/* Windows Installer */}
        <article className="hf-card-motion flex flex-col justify-between rounded-[6px] border border-white/10 bg-[#181818] p-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-white">
                <Monitor className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white">Windows PC / Laptop</h2>
                <p className="text-xs text-neutral-400">
                  {isId
                    ? "Setup Installer (.exe) · Windows 10 / 11 (64-bit)"
                    : "Setup Wizard (.exe) · Windows 10 / 11 (64-bit)"}
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-2.5 text-sm text-neutral-300">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  1
                </span>
                <span>
                  {isId
                    ? "Unduh installer Windows (.exe) yang sudah dioptimasi RAM-nya."
                    : "Download the low-RAM optimized Windows installer (.exe)."}
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  2
                </span>
                <span>
                  {isId
                    ? "Klik dua kali file setup untuk membuka wizard instalasi."
                    : "Double-click the file to launch the setup wizard."}
                </span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  3
                </span>
                <span>
                  {isId ? (
                    <>
                      Klik <strong className="text-white">Next</strong> sampai selesai, lalu buka{" "}
                      <strong className="text-white">Heartflix</strong> dari Desktop atau Start Menu.
                    </>
                  ) : (
                    <>
                      Click <strong className="text-white">Next</strong> until finished, then open{" "}
                      <strong className="text-white">Heartflix</strong> from Desktop or Start Menu.
                    </>
                  )}
                </span>
              </li>
            </ol>
          </div>

          <div className="mt-6 space-y-2.5">
            <a
              href={HEARTFLIX_DOWNLOADS.windowsExeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-white px-5 py-3 text-sm font-bold text-black transition hover:bg-neutral-200 active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              {isId ? "Unduh untuk Windows (.exe)" : "Download for Windows (.exe)"}
            </a>
            <p className="text-center text-[11px] text-neutral-400">
              {isId
                ? "Jika Windows SmartScreen muncul, klik Info lainnya → Tetap jalankan."
                : "If Windows SmartScreen shows up, click More info → Run anyway."}
            </p>
          </div>
        </article>
      </div>

      {/* What's New Highlights Grid */}
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {highlights.map((h) => (
          <div
            key={h.title}
            className="rounded-[6px] border border-white/10 bg-[#181818] p-4"
          >
            <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/8">
              {h.icon}
            </div>
            <h3 className="text-sm font-bold text-white">{h.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-neutral-400">
              {h.desc}
            </p>
          </div>
        ))}
      </div>

      {/* GitHub Releases Link */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-white/10 bg-[#141414] px-5 py-4">
        <div className="text-sm text-neutral-300">
          {isId
            ? "Mencari versi sebelumnya atau catatan rilis lengkap? Semua rilis tersedia di GitHub."
            : "Looking for older versions or full release notes? All releases are on GitHub."}
        </div>
        <a
          href={HEARTFLIX_DOWNLOADS.releasesPageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:border-white hover:bg-white/10"
        >
          {isId ? "Buka Rilis GitHub" : "Open GitHub Releases"}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
