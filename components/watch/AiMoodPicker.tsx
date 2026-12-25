"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, Play, Sparkles, X } from "lucide-react";
import {
  buildSearchableIndex,
  getLocalFallbackRecommendations,
} from "@/lib/watch/search-index";
import { useWatch } from "./WatchContext";

interface RecommendPick {
  id: string;
  reason: string;
}

const PRESET_PROMPTS = [
  { label: "Temenin Makan (15–30m)", emoji: "🍜", prompt: "temenin makan 15-30 menit vibe santai atau mukbang" },
  { label: "Butuh Ketawa", emoji: "😂", prompt: "episode paling lucu ngakak game chaos" },
  { label: "Chill Sebelum Tidur", emoji: "🌙", prompt: "vlog santai chill hangat sebelum tidur" },
  { label: "Starter Pack S2U Baru", emoji: "✨", prompt: "rekomendasi wajib tonton untuk S2U baru" },
];

export function AiMoodPicker() {
  const { activeProfileId, getProfileDisplay, watchHistory } = useWatch();
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    intro: string;
    picks: RecommendPick[];
    source: string;
  } | null>(null);

  const indexMap = useMemo(
    () => new Map(buildSearchableIndex().map((x) => [x.id, x])),
    [],
  );

  const activeProfile = getProfileDisplay(activeProfileId);

  const runRecommend = async (queryText: string, isPreset = false) => {
    const clean = queryText.trim();
    if (!clean) return;
    setLoading(true);
    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: clean,
          activeProfile: activeProfile.name,
          watchedIds: watchHistory.map((h) => h.videoId).slice(-30),
          preset: isPreset,
        }),
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        intro?: string;
        picks?: RecommendPick[];
        source?: string;
      };
      const valid = (data.picks ?? []).filter((p) => indexMap.has(p.id));
      if (valid.length === 0) {
        setResult({
          ...getLocalFallbackRecommendations(
            clean,
            activeProfile.name,
            watchHistory.map((h) => h.videoId),
          ),
          source: "local",
        });
      } else {
        setResult({
          intro: data.intro || "Rekomendasi buat kamu:",
          picks: valid,
          source: data.source || "gemini",
        });
      }
    } catch {
      setResult({
        ...getLocalFallbackRecommendations(
          clean,
          activeProfile.name,
          watchHistory.map((h) => h.videoId),
        ),
        source: "local",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1600px] px-4 sm:px-8 lg:px-14">
      <div className="rounded-xl border border-white/10 bg-gradient-to-r from-[#1d1d1d] via-[#181818] to-[#1a1516] p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-[#e50914] uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              Mood Picker
            </p>
            <h2 className="mt-0.5 text-base font-bold text-white sm:text-lg">
              Lagi bingung mau nonton apa?
            </h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void runRecommend(prompt, false);
            }}
            className="flex w-full max-w-md items-center gap-2"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder='Mis. "vlog santai Carmen 20m sub ID"...'
              className="w-full rounded-full border border-white/20 bg-black/60 px-3.5 py-2 text-xs text-white placeholder:text-neutral-500 focus:border-white/60 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#e50914] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#f40612] disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Cari"}
            </button>
          </form>
        </div>

        {/* Preset Chips */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRESET_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              disabled={loading}
              onClick={() => {
                setPrompt(item.prompt);
                void runRecommend(item.prompt, true);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-neutral-200 transition hover:border-white/40 hover:bg-white/15 disabled:opacity-50"
            >
              <span>{item.emoji}</span>
              {item.label}
            </button>
          ))}
        </div>

        {/* Results */}
        {result && (
          <div className="mt-4 border-t border-white/10 pt-4">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-neutral-200">{result.intro}</p>
                <p className="mt-0.5 text-[10px] text-neutral-500">
                  {result.source === "gemini" ? "Kurasi Gemini AI" : "Pencarian pintar lokal"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResult(null)}
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-neutral-300 hover:bg-white/20 hover:text-white"
                aria-label="Close recommendations"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {result.picks.map((pick) => {
                const item = indexMap.get(pick.id);
                if (!item) return null;
                return (
                  <Link
                    key={pick.id}
                    href={`/watch/player/${item.id}`}
                    className="group flex flex-col overflow-hidden rounded-lg border border-white/10 bg-[#141414] transition hover:border-white/35"
                  >
                    <div className="relative aspect-video w-full bg-black">
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute right-1.5 bottom-1.5 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                        {item.duration}
                      </span>
                      <span className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded bg-[#e50914] px-1.5 py-0.5 text-[9px] font-bold text-white">
                        <Play className="h-2.5 w-2.5 fill-white" /> Play
                      </span>
                    </div>
                    <div className="flex-1 p-2.5">
                      <p className="line-clamp-2 text-xs font-bold text-white group-hover:text-amber-300">
                        {item.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-neutral-400">
                        {pick.reason}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
