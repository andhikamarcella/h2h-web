"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Camera, Check, Copy, Download, Play, Trash2, Info, RotateCcw, Upload, Users } from "lucide-react";
import type {
  WatchEpisode,
  WatchSeries,
  WatchShort,
} from "@/lib/watch/catalog";
import { compressProfilePhotoFile } from "@/lib/watch/profile-storage";
import { useAppState } from "@/components/providers/AppStateProvider";
import { NetflixGridSkeleton } from "./NetflixSkeletons";
import { HeartflixWrapped } from "./HeartflixWrapped";
import { useWatch } from "./WatchContext";
import {
  formatLastWatchedRelative,
  formatRemainingTime,
  formatSecondsClock,
} from "./watch-helpers";

type ListTab = "all" | "watchlist" | "continue" | "history";

export function MyListClient() {
  const {
    myList,
    shorts,
    continueWatching,
    watchHistory,
    getSeries,
    getEpisode,
    toggleMyList,
    removeFromContinueWatching,
    removeFromWatchHistory,
    openInfoModal,
    getProgressForVideo,
    activeProfileId,
    setShowProfilePicker,
    getProfileDisplay,
    updateCustomProfile,
    exportBackupJson,
    importBackupJson,
    hydrated,
  } = useWatch();

  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const [activeTab, setActiveTab] = useState<ListTab>("all");
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupText, setBackupText] = useState("");
  const [backupStatus, setBackupStatus] = useState<string | null>(null);
  const [copiedBackup, setCopiedBackup] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const activeProfile = getProfileDisplay(activeProfileId);

  const savedSeries = useMemo(() => {
    const list: WatchSeries[] = [];
    for (const entry of myList) {
      if (entry.type === "series") {
        const found = getSeries(entry.id);
        if (found) list.push(found);
      }
    }
    return list;
  }, [myList, getSeries]);

  const savedEpisodes = useMemo(() => {
    const list: WatchEpisode[] = [];
    for (const entry of myList) {
      if (entry.type === "episode") {
        const found = getEpisode(entry.id);
        if (found) list.push(found);
      }
    }
    return list;
  }, [myList, getEpisode]);

  const savedShorts = useMemo(() => {
    const map = new Map(shorts.map((s) => [s.videoId, s]));
    const list: WatchShort[] = [];
    for (const entry of myList) {
      if (entry.type === "episode" && !getEpisode(entry.id)) {
        const found = map.get(entry.id);
        if (found) list.push(found);
      }
    }
    return list;
  }, [myList, shorts, getEpisode]);

  const continueItems = useMemo(() => {
    return continueWatching
      .map((entry) => ({ entry, episode: getEpisode(entry.videoId) }))
      .filter(
        (
          item,
        ): item is {
          entry: (typeof continueWatching)[number];
          episode: WatchEpisode;
        } => Boolean(item.episode),
      );
  }, [continueWatching, getEpisode]);

  const historyItems = useMemo(() => {
    return watchHistory
      .map((entry) => ({ entry, episode: getEpisode(entry.videoId) }))
      .filter(
        (
          item,
        ): item is {
          entry: (typeof watchHistory)[number];
          episode: WatchEpisode;
        } => Boolean(item.episode),
      );
  }, [watchHistory, getEpisode]);

  const nothingTracked =
    savedSeries.length === 0 &&
    savedEpisodes.length === 0 &&
    savedShorts.length === 0 &&
    continueItems.length === 0 &&
    historyItems.length === 0;

  return (
    <div className="mx-auto max-w-[1480px] px-4 pt-20 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <div className="border-b border-white/10 pb-6">
        {/* Authentic Netflix App Profile Header Card */}
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-white/10 bg-[#1a1a1a] p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="group relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-[6px] bg-gradient-to-br from-[#e50914] to-[#831010] ring-1 ring-white/20 sm:h-16 sm:w-16"
              aria-label={isId ? "Ubah foto profil dari perangkat" : "Change profile photo from device"}
              title={isId ? "Ketuk untuk unggah foto dari HP/perangkat" : "Tap to upload photo from your device"}
            >
              {activeProfile.avatarUrl ? (
                <img
                  src={activeProfile.avatarUrl}
                  alt={activeProfile.name}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover object-top select-none"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sm font-black text-white">
                  S2U
                </div>
              )}
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                <Camera className="h-4 w-4 text-white" />
              </span>
            </button>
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
                  // Ignore unreadable file errors.
                }
              }}
            />
            <div className="min-w-0">
              <p className="whitespace-nowrap text-[10px] font-bold tracking-[0.2em] text-[#e50914] uppercase">
                {isId ? "Profil" : "Profile"}
              </p>
              <h1 className="truncate text-lg font-bold tracking-tight text-white sm:text-2xl">
                {activeProfile.name}
              </h1>
              <p className="truncate text-[11px] text-neutral-400 sm:text-xs">
                {savedSeries.length + savedEpisodes.length + savedShorts.length}{" "}
                {isId ? "tersimpan" : "saved"} · {continueItems.length}{" "}
                {isId ? "sedang ditonton" : "in progress"}
              </p>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <Link
              href="/watch/download"
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/20 bg-[#e50914] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#f40612] sm:px-3.5"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span>{isId ? "Aplikasi" : "Get App"}</span>
            </Link>
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 sm:px-3.5"
            >
              <Camera className="h-3.5 w-3.5 shrink-0" />
              <span>{isId ? "Foto" : "Photo"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setBackupOpen((v) => !v);
                setBackupStatus(null);
              }}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 sm:px-3.5"
            >
              <Upload className="h-3.5 w-3.5 shrink-0" />
              <span>{isId ? "Cadangkan" : "Backup"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowProfilePicker(true)}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 sm:px-3.5"
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>{isId ? "Ganti Profil" : "Switch"}</span>
            </button>
          </div>
        </div>

        {/* Local Backup / Sync Panel (Export / Import JSON between Web, APK & Windows PC) */}
        {backupOpen && (
          <div className="mb-5 rounded-xl border border-white/15 bg-[#1b1b1b] p-4">
            <p className="text-sm font-bold text-white">
              {isId ? "Cadangkan / Pulihkan Data Profil (JSON)" : "Sync / Backup Profile Data (JSON)"}
            </p>
            <p className="mt-1 text-xs text-neutral-400">
              {isId
                ? "Ekspor Daftar Saya, Lanjut Menonton, riwayat, dan pengaturan untuk dipindah antara Web, APK, dan PC."
                : "Export your My List, Continue Watching, watched history, and settings to move between Web, APK, and Windows PC."}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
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
                  setBackupStatus(isId ? "File cadangan JSON diunduh." : "Backup JSON downloaded.");
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200"
              >
                <Download className="h-3.5 w-3.5" /> {isId ? "Unduh JSON" : "Download JSON"}
              </button>
              <button
                type="button"
                onClick={() => {
                  const raw = exportBackupJson();
                  setBackupText(raw);
                  void navigator.clipboard?.writeText(raw);
                  setCopiedBackup(true);
                  setBackupStatus(isId ? "Kode cadangan disalin." : "Backup code copied to clipboard.");
                  window.setTimeout(() => setCopiedBackup(false), 1800);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
              >
                {copiedBackup ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedBackup ? (isId ? "Disalin" : "Copied") : isId ? "Salin Kode" : "Copy Code"}
              </button>
            </div>
            <textarea
              value={backupText}
              onChange={(e) => setBackupText(e.target.value)}
              placeholder={isId ? "Tempel JSON cadangan di sini..." : "Paste backup JSON here to restore..."}
              rows={4}
              className="mt-3 w-full rounded border border-white/15 bg-black/60 p-2.5 font-mono text-[11px] text-neutral-200 outline-none focus:border-white/50"
            />
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  const res = importBackupJson(backupText);
                  setBackupStatus(res.message);
                }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-[#e50914] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#f40612]"
              >
                <Upload className="h-3.5 w-3.5" /> {isId ? "Pulihkan" : "Restore Backup"}
              </button>
              {backupStatus && (
                <span className="text-xs font-medium text-emerald-300">{backupStatus}</span>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {isId ? "Daftar Saya" : "My List"}
            </h2>
            <p className="mt-1 text-xs text-neutral-400 sm:text-sm">
              {isId
                ? "Serial tersimpan, episode yang sedang ditonton, dan riwayat."
                : "Saved shows, episodes in progress, and watch history."}
            </p>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] sm:flex-wrap [&::-webkit-scrollbar]:hidden">
            {(
              [
                { id: "all", label: isId ? "Semua" : "All" },
                {
                  id: "watchlist",
                  label: `${isId ? "Tersimpan" : "Saved"} (${savedSeries.length + savedEpisodes.length + savedShorts.length})`,
                },
                {
                  id: "continue",
                  label: `${isId ? "Lanjut" : "Continue"} (${continueItems.length})`,
                },
                {
                  id: "history",
                  label: `${isId ? "Riwayat" : "History"} (${historyItems.length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? "bg-white text-black"
                    : "border border-white/15 bg-[#222222] text-neutral-300 hover:border-white/35 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!hydrated ? (
        <NetflixGridSkeleton embedded cards={8} />
      ) : (
        <>
          <div className="mt-6">
            <HeartflixWrapped />
          </div>
          {nothingTracked ? (
        <div className="py-16 text-center">
          <p className="text-lg font-semibold text-white">
            {isId ? "Belum ada yang disimpan." : "Nothing saved yet."}
          </p>
          <p className="mt-2 text-sm text-neutral-400">
            {isId
              ? "Ketuk + Daftar Saya di serial atau episode mana saja untuk menyimpannya di sini."
              : "Tap + My List on any series or episode to find it here later."}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/watch"
              className="rounded bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-neutral-200"
            >
              {isId ? "Jelajahi Beranda" : "Browse Home"}
            </Link>
            <Link
              href="/watch/series"
              className="rounded border border-white/25 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
            >
              {isId ? "Lihat Serial" : "Explore Series"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-12">
          {/* Continue Watching Tracker */}
          {(activeTab === "all" || activeTab === "continue") &&
            continueItems.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-white">
                  {isId ? "Lanjut Menonton" : "Continue Watching"} ({continueItems.length})
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {continueItems.map(({ entry, episode }) => {
                    const pct =
                      entry.durationSeconds > 0
                        ? Math.min(
                            100,
                            Math.max(
                              3,
                              Math.round(
                                (entry.currentTime / entry.durationSeconds) *
                                  100,
                              ),
                            ),
                          )
                        : 0;
                    return (
                      <article
                        key={episode.videoId}
                        className="flex flex-col overflow-hidden rounded border border-white/10 bg-[#1a1a1a]"
                      >
                        <Link
                          href={`/watch/player/${episode.videoId}`}
                          className="relative block aspect-video w-full overflow-hidden bg-black"
                        >
                          <img
                            src={episode.thumbnailFallback}
                            alt={episode.title}
                            className="h-full w-full scale-[1.03] object-cover"
                          />
                          <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-neutral-200 tabular-nums">
                            {formatSecondsClock(entry.currentTime)} /{" "}
                            {episode.duration}
                          </span>
                          <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                            <span
                              className="block h-full bg-[#e50914]"
                              style={{ width: `${pct}%` }}
                            />
                          </span>
                        </Link>
                        <div className="flex flex-1 flex-col justify-between p-3.5">
                          <div>
                            <p className="text-[11px] text-neutral-400">
                              {episode.seriesTitle}
                              {episode.episodeNumber !== undefined
                                ? ` · EP.${episode.episodeNumber}`
                                : ""}
                              {" · "}
                              {formatLastWatchedRelative(entry.updatedAt)}
                            </p>
                            <Link
                              href={`/watch/player/${episode.videoId}`}
                              className="mt-1 line-clamp-2 text-sm font-medium text-white hover:underline"
                            >
                              {episode.title}
                            </Link>
                            <p className="mt-1 text-xs font-medium text-neutral-300">
                              {formatRemainingTime(
                                entry.currentTime,
                                entry.durationSeconds,
                              )}
                            </p>
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <Link
                              href={`/watch/player/${episode.videoId}`}
                              className="inline-flex items-center gap-1 rounded bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200"
                            >
                              <Play className="h-3 w-3 fill-black" />
                              {isId ? "Lanjut" : "Resume"}
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                removeFromContinueWatching(episode.videoId)
                              }
                              className="ml-auto inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1.5 text-xs text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                              aria-label={`Remove ${episode.title} from Continue Watching`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

          {/* Saved Series */}
          {(activeTab === "all" || activeTab === "watchlist") &&
            savedSeries.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-white">
                  {isId ? "Serial Tersimpan" : "Saved Series"} ({savedSeries.length})
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {savedSeries.map((s) => (
                    <article
                      key={s.slug}
                      className="overflow-hidden rounded-md border border-white/10 bg-[#1a1a1a]"
                    >
                      <Link
                        href={`/watch/series/${s.slug}`}
                        className="relative block aspect-video w-full overflow-hidden bg-black"
                      >
                        <img
                          src={`https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`}
                          alt={s.title}
                          className="h-full w-full scale-[1.04] object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        <span className="absolute bottom-3 left-3 rounded bg-black/75 px-2 py-0.5 text-xs font-medium text-neutral-200">
                          {s.episodes.length} {isId ? "Episode" : "Episodes"} · {s.releaseYear}
                        </span>
                      </Link>
                      <div className="p-4">
                        <Link
                          href={`/watch/series/${s.slug}`}
                          className="text-base font-bold text-white hover:underline"
                        >
                          {s.title}
                        </Link>
                        <p className="mt-1 line-clamp-2 text-xs text-neutral-400">
                          {s.tagline}
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                          {s.episodes[0] && (
                            <Link
                              href={`/watch/player/${s.episodes[0].videoId}`}
                              className="inline-flex items-center gap-1.5 rounded bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200"
                            >
                              <Play className="h-3.5 w-3.5 fill-black" />
                              {isId ? "Putar" : "Play"}
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => openInfoModal(s.slug)}
                            className="inline-flex items-center gap-1 rounded border border-white/20 px-3 py-1.5 text-xs text-neutral-200 hover:border-white/50 hover:text-white"
                          >
                            <Info className="h-3.5 w-3.5" /> {isId ? "Detail" : "Details"}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleMyList("series", s.slug)}
                            className="ml-auto inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1.5 text-xs text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                            aria-label={`Remove ${s.title} from My List`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

          {/* Saved Shorts */}
          {(activeTab === "all" || activeTab === "watchlist") &&
            savedShorts.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-white">
                  {isId ? "Shorts Tersimpan" : "Saved Shorts"} ({savedShorts.length})
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                  {savedShorts.map((sh) => (
                    <article
                      key={sh.videoId}
                      className="flex flex-col overflow-hidden rounded border border-white/10 bg-[#1a1a1a]"
                    >
                      <Link
                        href={`/watch/shorts?v=${sh.videoId}`}
                        className="relative aspect-[9/16] w-full bg-black"
                      >
                        <img
                          src={sh.thumbnailPortrait}
                          onError={(e) => {
                            if (e.currentTarget.src !== sh.thumbnailFallback) {
                              e.currentTarget.src = sh.thumbnailFallback;
                            }
                          }}
                          alt={sh.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-2 left-2 rounded-xs bg-[#e50914] px-1.5 py-0.5 text-[9px] font-black text-white uppercase">
                          SHORT
                        </span>
                      </Link>
                      <div className="flex flex-1 flex-col justify-between p-2.5">
                        <Link
                          href={`/watch/shorts?v=${sh.videoId}`}
                          className="line-clamp-2 text-xs font-medium text-white hover:underline"
                        >
                          {sh.title.replace(/#\S+/g, "").trim() || sh.title}
                        </Link>
                        <div className="mt-2.5 flex items-center gap-1.5">
                          <Link
                            href={`/watch/shorts?v=${sh.videoId}`}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded bg-white px-2.5 py-1 text-[11px] font-semibold text-black hover:bg-neutral-200"
                          >
                            <Play className="h-3 w-3 fill-black" />
                            Watch
                          </Link>
                          <button
                            type="button"
                            onClick={() => toggleMyList("episode", sh.videoId)}
                            className="inline-flex items-center justify-center rounded border border-white/15 p-1 text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                            aria-label={`Remove ${sh.title} from My List`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

          {/* Saved Episodes */}
          {(activeTab === "all" || activeTab === "watchlist") &&
            savedEpisodes.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-white">
                  {isId ? "Episode Tersimpan" : "Saved Episodes"} ({savedEpisodes.length})
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {savedEpisodes.map((ep) => {
                    const epProgress = getProgressForVideo(ep.videoId);
                    return (
                      <article
                        key={ep.videoId}
                        className="flex flex-col overflow-hidden rounded border border-white/10 bg-[#1a1a1a]"
                      >
                        <Link
                          href={`/watch/player/${ep.videoId}`}
                          className="relative aspect-video w-full bg-black"
                        >
                          <img
                            src={ep.thumbnailFallback}
                            alt={ep.title}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-neutral-200 tabular-nums">
                            {ep.duration}
                          </span>
                        </Link>
                        <div className="flex flex-1 flex-col justify-between p-3.5">
                          <div>
                            <p className="text-[11px] text-neutral-400">
                              {ep.seriesTitle}
                              {ep.episodeNumber !== undefined
                                ? ` · EP.${ep.episodeNumber}`
                                : ""}
                              {epProgress
                                ? ` · ${formatRemainingTime(epProgress.currentTime, epProgress.durationSeconds)}`
                                : ""}
                            </p>
                            <Link
                              href={`/watch/player/${ep.videoId}`}
                              className="mt-1 line-clamp-2 text-sm font-medium text-white hover:underline"
                            >
                              {ep.title}
                            </Link>
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <Link
                              href={`/watch/player/${ep.videoId}`}
                              className="inline-flex items-center gap-1 rounded bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200"
                            >
                              <Play className="h-3 w-3 fill-black" />
                              {epProgress ? "Resume" : "Play"}
                            </Link>
                            <button
                              type="button"
                              onClick={() => toggleMyList("episode", ep.videoId)}
                              className="ml-auto inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1.5 text-xs text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                              aria-label={`Remove ${ep.title} from My List`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}

          {/* Watch It Again History */}
          {(activeTab === "all" || activeTab === "history") &&
            historyItems.length > 0 && (
              <section>
                <h2 className="text-lg font-semibold text-white">
                  {isId ? "Tonton Lagi" : "Watch It Again"} ({historyItems.length})
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {historyItems.map(({ entry, episode }) => (
                    <article
                      key={episode.videoId}
                      className="flex flex-col overflow-hidden rounded border border-white/10 bg-[#1a1a1a]"
                    >
                      <Link
                        href={`/watch/player/${episode.videoId}?t=0`}
                        className="relative aspect-video w-full bg-black"
                      >
                        <img
                          src={episode.thumbnailFallback}
                          alt={episode.title}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute top-2 left-2 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                          Watched{" "}
                          {entry.watchCount > 1 ? `${entry.watchCount}x` : ""}
                        </span>
                        <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-neutral-200 tabular-nums">
                          {episode.duration}
                        </span>
                      </Link>
                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <p className="text-[11px] text-neutral-400">
                            {episode.seriesTitle}
                            {episode.episodeNumber !== undefined
                              ? ` · EP.${episode.episodeNumber}`
                              : ""}
                            {" · "}
                            {formatLastWatchedRelative(entry.completedAt)}
                          </p>
                          <Link
                            href={`/watch/player/${episode.videoId}?t=0`}
                            className="mt-1 line-clamp-2 text-sm font-medium text-white hover:underline"
                          >
                            {episode.title}
                          </Link>
                        </div>
                        <div className="mt-3 flex items-center gap-2">
                          <Link
                            href={`/watch/player/${episode.videoId}?t=0`}
                            className="inline-flex items-center gap-1 rounded bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-neutral-200"
                          >
                            <RotateCcw className="h-3 w-3" />
                            {isId ? "Tonton Lagi" : "Watch Again"}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromWatchHistory(episode.videoId)
                            }
                            className="ml-auto inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1.5 text-xs text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                            aria-label={`Remove ${episode.title} from Watch History`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
        </div>
          )}
        </>
      )}
    </div>
  );
}
