"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookmarkPlus, Check, Flag, Moon, PictureInPicture2, Share2, Timer } from "lucide-react";
import { useWatch } from "./WatchContext";

const SLEEP_OPTIONS = [0, 15, 30, 60] as const;

export function PlayerQuickExtras({
  videoId,
  title,
  getCurrentTime,
}: {
  videoId: string;
  title: string;
  getCurrentTime: () => number;
}) {
  const router = useRouter();
  const { openMiniPlayer, reactionsByVideo, addReaction, addSavedMoment } = useWatch();
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [dimMode, setDimMode] = useState(false);
  const [sleepIdx, setSleepIdx] = useState(0);
  const [sleepEnded, setSleepEnded] = useState(false);
  const reactions = reactionsByVideo[videoId] ?? { heart: 0, laugh: 0, fire: 0 };

  const sleepMinutes = SLEEP_OPTIONS[sleepIdx];

  useEffect(() => {
    if (sleepMinutes === 0) return;
    const t = window.setTimeout(() => {
      setSleepEnded(true);
      setSleepIdx(0);
      setDimMode(true);
    }, sleepMinutes * 60_000);
    return () => window.clearTimeout(t);
  }, [sleepMinutes]);

  const handleMiniPlayer = () => {
    openMiniPlayer({
      videoId,
      title,
      startSeconds: Math.max(0, Math.floor(getCurrentTime() || 0)),
    });
    router.push("/watch");
  };

  const handleBookmarkMoment = () => {
    const sec = Math.max(0, Math.floor(getCurrentTime() || 0));
    addSavedMoment({ videoId, title, seconds: sec });
    setBookmarked(true);
    window.setTimeout(() => setBookmarked(false), 1800);
  };

  const handleShareTimestamp = () => {
    const sec = Math.max(0, Math.floor(getCurrentTime() || 0));
    const url = `${window.location.origin}/watch/player/${videoId}?t=${sec}`;
    void navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const reportUrl = `https://github.com/andhikamarcella/h2h-web/issues/new?title=${encodeURIComponent(
    `[Heartflix Report] ${title} (${videoId})`,
  )}&body=${encodeURIComponent(
    `Video ID: ${videoId}\nTitle: ${title}\nIssue: Broken / Private / Missing Indonesian subtitle (delete as needed)\n`,
  )}`;

  return (
    <>
      <div className="hidden items-center gap-1 lg:flex">
        {/* Quick Reactions feeding Trending Now */}
        <button
          type="button"
          onClick={() => addReaction(videoId, "heart")}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-black/45 px-2 py-1 text-[11px] font-medium text-neutral-200 ring-1 ring-white/15 transition hover:bg-white/15"
          title="React Heart"
          aria-label="React Heart"
        >
          <span>❤️</span>
          {reactions.heart > 0 && <span className="tabular-nums">{reactions.heart}</span>}
        </button>
        <button
          type="button"
          onClick={() => addReaction(videoId, "laugh")}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-black/45 px-2 py-1 text-[11px] font-medium text-neutral-200 ring-1 ring-white/15 transition hover:bg-white/15"
          title="React Funny"
          aria-label="React Funny"
        >
          <span>😂</span>
          {reactions.laugh > 0 && <span className="tabular-nums">{reactions.laugh}</span>}
        </button>
        <button
          type="button"
          onClick={() => addReaction(videoId, "fire")}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-black/45 px-2 py-1 text-[11px] font-medium text-neutral-200 ring-1 ring-white/15 transition hover:bg-white/15"
          title="React Fire"
          aria-label="React Fire"
        >
          <span>🔥</span>
          {reactions.fire > 0 && <span className="tabular-nums">{reactions.fire}</span>}
        </button>

        {/* Sleep Timer (15 / 30 / 60 min) */}
        <button
          type="button"
          onClick={() => {
            setSleepEnded(false);
            setSleepIdx((i) => (i + 1) % SLEEP_OPTIONS.length);
          }}
          className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1.5 text-[11px] font-medium ring-1 transition ${
            sleepMinutes > 0
              ? "bg-sky-500/25 text-sky-200 ring-sky-400/50"
              : "bg-black/45 text-neutral-200 ring-white/20 hover:bg-white/15"
          }`}
          title="Sleep timer (Off / 15m / 30m / 60m)"
          aria-label="Cycle sleep timer"
        >
          <Timer className="h-3.5 w-3.5" />
          {sleepMinutes > 0 && <span className="font-mono text-[10px]">{sleepMinutes}m</span>}
        </button>

        {/* Dim Mode */}
        <button
          type="button"
          onClick={() => {
            setSleepEnded(false);
            setDimMode((v) => !v);
          }}
          className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1.5 text-[11px] font-medium ring-1 transition ${
            dimMode
              ? "bg-amber-500/25 text-amber-200 ring-amber-400/50"
              : "bg-black/45 text-neutral-200 ring-white/20 hover:bg-white/15"
          }`}
          title="Dim screen for bedtime / battery saving"
          aria-label="Toggle dim mode"
        >
          <Moon className="h-3.5 w-3.5" />
        </button>

        {/* Bookmark exact timestamp moment */}
        <button
          type="button"
          onClick={handleBookmarkMoment}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-black/45 px-2 py-1.5 text-[11px] font-medium text-neutral-200 ring-1 ring-white/20 transition hover:bg-white/15"
          title="Bookmark current timestamp to My List"
          aria-label="Bookmark current timestamp"
        >
          {bookmarked ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" />
          ) : (
            <BookmarkPlus className="h-3.5 w-3.5" />
          )}
        </button>

        {/* Share exact timestamp link */}
        <button
          type="button"
          onClick={handleShareTimestamp}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-black/45 px-2 py-1.5 text-[11px] font-medium text-neutral-200 ring-1 ring-white/20 transition hover:bg-white/15"
          title="Copy link at current timestamp"
          aria-label="Copy link at current timestamp"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
        </button>

        {/* Floating Mini-Player (PiP) */}
        <button
          type="button"
          onClick={handleMiniPlayer}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-black/45 px-2 py-1.5 text-[11px] font-medium text-neutral-200 ring-1 ring-white/20 transition hover:bg-white/15"
          title="Minimize to Floating Mini-Player"
          aria-label="Minimize to Floating Mini-Player"
        >
          <PictureInPicture2 className="h-3.5 w-3.5" />
        </button>

        {/* Report broken link / request subtitle */}
        <a
          href={reportUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded bg-black/45 px-2 py-1.5 text-[11px] font-medium text-neutral-300 ring-1 ring-white/15 transition hover:bg-red-600/80 hover:text-white"
          title="Report broken video or request subtitle"
          aria-label="Report broken video or request subtitle"
        >
          <Flag className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Gentle Dim Mode Overlay */}
      {dimMode && (
        <div
          onClick={() => {
            setDimMode(false);
            setSleepEnded(false);
          }}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
              setDimMode(false);
              setSleepEnded(false);
            }
          }}
          className="fixed inset-0 z-[120] flex cursor-pointer items-center justify-center bg-black/75 transition"
          aria-label="Tap to exit dim mode"
        >
          {sleepEnded ? (
            <div className="rounded-xl border border-white/20 bg-[#181818] px-6 py-4 text-center shadow-2xl">
              <Moon className="mx-auto h-6 w-6 text-amber-300" />
              <p className="mt-2 text-sm font-bold text-white">Sleep timer finished</p>
              <p className="mt-1 text-xs text-neutral-400">Tap anywhere to brighten screen.</p>
            </div>
          ) : (
            <span className="rounded-full bg-black/50 px-4 py-1.5 text-[11px] font-medium text-neutral-300">
              Dim Mode · Tap to exit
            </span>
          )}
        </div>
      )}
    </>
  );
}
