"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Copy, Play, Plus, Share2, Trash2 } from "lucide-react";
import { buildSearchableIndex } from "@/lib/watch/search-index";
import { useAppState } from "@/components/providers/AppStateProvider";

export function MixPlaylistClient() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const params = useSearchParams();
  const initialTitle =
    params.get("title") || (isId ? "Starter Pack S2U Baru" : "New S2U Starter Pack");
  const initialIds = (params.get("v") || "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[A-Za-z0-9_-]{11}$/.test(s));

  const [mixTitle, setMixTitle] = useState(initialTitle);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialIds.length > 0
      ? initialIds
      : ["Ay7nG31ayEM", "q-uF3WtQWow", "gQnB2BABrqI", "tcSf_AgA2gg", "1VqxWNwgf5Q"],
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);

  const catalog = useMemo(() => buildSearchableIndex(), []);
  const catalogMap = useMemo(() => new Map(catalog.map((c) => [c.id, c])), [catalog]);

  const selectedItems = selectedIds
    .map((id) => catalogMap.get(id))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const candidates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog
      .filter((item) => !selectedIds.includes(item.id))
      .filter((item) => {
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.series.toLowerCase().includes(q) ||
          item.tags.some((t) => t.includes(q))
        );
      })
      .slice(0, 12);
  }, [catalog, selectedIds, searchQuery]);

  const sharePath = `/watch/mix?title=${encodeURIComponent(
    mixTitle.trim() || "Heartflix Mix",
  )}&v=${selectedIds.join(",")}`;

  const handleCopyShareLink = () => {
    const fullUrl = `${window.location.origin}${sharePath}`;
    void navigator.clipboard?.writeText(fullUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-20 pb-20 sm:px-8 md:pt-24 lg:px-14">
      <Link
        href="/watch"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {isId ? "Kembali ke Heartflix" : "Back to Heartflix"}
      </Link>

      <div className="rounded-xl border border-white/10 bg-[#1a1a1a] p-4 sm:p-6">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#e50914] uppercase">
          <Share2 className="h-3.5 w-3.5" />
          {isId ? "Playlist Bagikan" : "Shareable Mix"}
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <input
            type="text"
            value={mixTitle}
            onChange={(e) => setMixTitle(e.target.value)}
            maxLength={60}
            aria-label={isId ? "Judul playlist" : "Playlist title"}
            className="w-full max-w-lg rounded-lg border border-white/15 bg-black/50 px-3.5 py-2 text-lg font-bold text-white outline-none focus:border-white/50 sm:text-2xl"
          />

          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
            {selectedItems[0] && (
              <Link
                href={`/watch/player/${selectedItems[0].id}`}
                className="inline-flex items-center justify-center gap-1.5 rounded bg-white px-4 py-2.5 text-xs font-bold text-black hover:bg-neutral-200 sm:py-2"
              >
                <Play className="h-3.5 w-3.5 fill-black" />
                {isId ? "Putar Mix" : "Play Mix"}
              </Link>
            )}
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded bg-[#e50914] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#f40612] sm:py-2"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied
                ? isId
                  ? "Tersalin!"
                  : "Copied!"
                : isId
                  ? "Salin Tautan"
                  : "Copy Link"}
            </button>
          </div>
        </div>
        <p className="mt-2 text-xs text-neutral-400">
          {isId
            ? `${selectedItems.length} / 10 video dipilih · Bagikan langsung lewat tautan ini.`
            : `${selectedItems.length} / 10 videos selected · Share directly with this link.`}
        </p>
      </div>

      {/* Selected Playlist Items */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {selectedItems.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-col overflow-hidden rounded-lg border border-white/10 bg-[#1a1a1a]"
          >
            <Link
              href={`/watch/player/${item.id}`}
              className="relative block aspect-video w-full overflow-hidden bg-black"
            >
              <img
                src={item.thumbnail}
                alt={item.title}
                className="h-full w-full scale-[1.04] object-cover"
              />
              <span className="absolute top-2 left-2 rounded bg-[#e50914] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                #{idx + 1}
              </span>
              <span className="absolute right-2 bottom-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                {item.duration}
              </span>
            </Link>
            <div className="flex flex-1 flex-col justify-between p-3">
              <div>
                <p className="text-[11px] text-neutral-400">{item.series}</p>
                <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-white">
                  {item.title}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <Link
                  href={`/watch/player/${item.id}`}
                  className="inline-flex items-center gap-1 rounded bg-white px-3 py-1 text-xs font-bold text-black hover:bg-neutral-200"
                >
                  <Play className="h-3 w-3 fill-black" /> {isId ? "Tonton" : "Watch"}
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedIds((prev) => prev.filter((id) => id !== item.id))}
                  className="cursor-pointer rounded border border-white/15 p-1.5 text-neutral-400 hover:border-red-400/50 hover:text-red-300"
                  aria-label={isId ? `Hapus ${item.title}` : `Remove ${item.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add More Videos Picker */}
      {selectedIds.length < 10 && (
        <section className="mt-8 rounded-xl border border-white/10 bg-[#1a1a1a] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-white">
              {isId ? "Tambah Video ke Playlist" : "Add Videos to Playlist"}
            </h2>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isId
                  ? "Cari judul atau suasana (bali, mukbang, seru)..."
                  : "Search title or vibe (bali, mukbang, chaos)..."
              }
              className="w-full max-w-xs rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 text-xs text-white placeholder:text-neutral-500 focus:border-white/50 focus:outline-none"
            />
          </div>

          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {candidates.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedIds((prev) => [...prev, item.id].slice(0, 10))}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 bg-[#141414] p-2.5 text-left transition hover:border-white/35"
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  loading="lazy"
                  className="h-12 w-20 shrink-0 rounded object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white">{item.title}</p>
                  <p className="truncate text-[10px] text-neutral-400">
                    {item.series} · {item.duration}
                  </p>
                </div>
                <Plus className="h-4 w-4 shrink-0 text-neutral-300" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
