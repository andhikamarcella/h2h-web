"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookmarkPlus,
  Check,
  Flag,
  Moon,
  MoreHorizontal,
  PictureInPicture2,
  Share2,
  Timer,
  X,
} from "lucide-react";
import { useWatch } from "./WatchContext";

const SLEEP_OPTIONS = [0, 15, 30, 60] as const;

export function PlayerQuickExtras({
  videoId,
  title,
  getCurrentTime,
  onMenuOpenChange,
  onInteract,
}: {
  videoId: string;
  title: string;
  getCurrentTime: () => number;
  onMenuOpenChange?: (open: boolean) => void;
  onInteract?: () => void;
}) {
  const router = useRouter();
  const { openMiniPlayer, reactionsByVideo, hasReacted, addReaction, addSavedMoment } = useWatch();
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [dimMode, setDimMode] = useState(false);
  const [sleepIdx, setSleepIdx] = useState(0);
  const [sleepEnded, setSleepEnded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuWrapRef = useRef<HTMLDivElement | null>(null);
  const reactions = reactionsByVideo[videoId] ?? { heart: 0, laugh: 0, fire: 0 };

  const setMobileMenuSafe = (next: boolean) => {
    setMobileMenuOpen(next);
    onMenuOpenChange?.(next);
    onInteract?.();
  };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onOutside = (e: PointerEvent) => {
      if (
        mobileMenuWrapRef.current &&
        !mobileMenuWrapRef.current.contains(e.target as Node)
      ) {
        setMobileMenuOpen(false);
        onMenuOpenChange?.(false);
      }
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [mobileMenuOpen, onMenuOpenChange]);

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
    setMobileMenuSafe(false);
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
      {/* Desktop Inline Toolbar */}
      <div
        className="hidden items-center gap-1 lg:flex"
        onPointerDown={(e) => {
          e.stopPropagation();
          onInteract?.();
        }}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.();
        }}
      >
        <button
          type="button"
          onClick={() => addReaction(videoId, "heart")}
          className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold ring-1 transition active:scale-95 ${
            hasReacted(videoId, "heart")
              ? "bg-rose-500/25 text-white ring-rose-400"
              : "bg-black/45 text-neutral-200 ring-white/15 hover:bg-white/15"
          }`}
          title="React Love (Global)"
          aria-label="React Love"
          aria-pressed={hasReacted(videoId, "heart")}
        >
          <span>❤️</span>
          {reactions.heart > 0 && <span className="tabular-nums">{reactions.heart}</span>}
        </button>
        <button
          type="button"
          onClick={() => addReaction(videoId, "laugh")}
          className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold ring-1 transition active:scale-95 ${
            hasReacted(videoId, "laugh")
              ? "bg-amber-500/25 text-white ring-amber-400"
              : "bg-black/45 text-neutral-200 ring-white/15 hover:bg-white/15"
          }`}
          title="React Laugh (Global)"
          aria-label="React Laugh"
          aria-pressed={hasReacted(videoId, "laugh")}
        >
          <span>😂</span>
          {reactions.laugh > 0 && <span className="tabular-nums">{reactions.laugh}</span>}
        </button>
        <button
          type="button"
          onClick={() => addReaction(videoId, "fire")}
          className={`inline-flex cursor-pointer items-center gap-1 rounded px-2 py-1 text-[11px] font-semibold ring-1 transition active:scale-95 ${
            hasReacted(videoId, "fire")
              ? "bg-orange-500/25 text-white ring-orange-400"
              : "bg-black/45 text-neutral-200 ring-white/15 hover:bg-white/15"
          }`}
          title="React Fire (Global)"
          aria-label="React Fire"
          aria-pressed={hasReacted(videoId, "fire")}
        >
          <span>🔥</span>
          {reactions.fire > 0 && <span className="tabular-nums">{reactions.fire}</span>}
        </button>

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

        <button
          type="button"
          onClick={handleShareTimestamp}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-black/45 px-2 py-1.5 text-[11px] font-medium text-neutral-200 ring-1 ring-white/20 transition hover:bg-white/15"
          title="Copy link at current timestamp"
          aria-label="Copy link at current timestamp"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={handleMiniPlayer}
          className="inline-flex cursor-pointer items-center gap-1 rounded bg-black/45 px-2 py-1.5 text-[11px] font-medium text-neutral-200 ring-1 ring-white/20 transition hover:bg-white/15"
          title="Minimize to Floating Mini-Player"
          aria-label="Minimize to Floating Mini-Player"
        >
          <PictureInPicture2 className="h-3.5 w-3.5" />
        </button>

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

      {/* Mobile & Tablet Compact Tools Trigger (100% Feature Parity!) */}
      <div
        ref={mobileMenuWrapRef}
        className="relative lg:hidden"
        onPointerDown={(e) => {
          e.stopPropagation();
          onInteract?.();
        }}
        onClick={(e) => {
          e.stopPropagation();
          onInteract?.();
        }}
      >
        <button
          type="button"
          onClick={() => setMobileMenuSafe(!mobileMenuOpen)}
          className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded text-white ring-1 transition ${
            mobileMenuOpen
              ? "bg-white text-black ring-white"
              : "bg-black/50 ring-white/25 hover:bg-white/20"
          }`}
          aria-label="Open player tools"
          aria-expanded={mobileMenuOpen}
          title="Player tools"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>

        {mobileMenuOpen && (
          <div
            data-hf-hud-menu="true"
            className="absolute top-10 right-0 z-50 max-h-[70vh] w-56 overflow-y-auto overscroll-contain rounded-lg border border-white/20 bg-[#181818]/98 p-2.5 shadow-2xl"
          >
            <div className="mb-2 flex items-center justify-between border-b border-white/10 pb-1.5">
              <span className="text-[11px] font-bold text-neutral-300">Tools</span>
              <button
                type="button"
                onClick={() => setMobileMenuSafe(false)}
                className="text-neutral-400 hover:text-white"
                aria-label="Close tools"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Global Reactions */}
            <div className="mb-2 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => addReaction(videoId, "heart")}
                className={`flex items-center justify-center gap-1 rounded py-1.5 text-xs font-semibold text-white ring-1 transition active:scale-95 ${
                  hasReacted(videoId, "heart")
                    ? "bg-rose-500/30 ring-rose-400"
                    : "bg-white/10 ring-transparent"
                }`}
              >
                ❤️ {reactions.heart > 0 && <span className="tabular-nums">{reactions.heart}</span>}
              </button>
              <button
                type="button"
                onClick={() => addReaction(videoId, "laugh")}
                className={`flex items-center justify-center gap-1 rounded py-1.5 text-xs font-semibold text-white ring-1 transition active:scale-95 ${
                  hasReacted(videoId, "laugh")
                    ? "bg-amber-500/30 ring-amber-400"
                    : "bg-white/10 ring-transparent"
                }`}
              >
                😂 {reactions.laugh > 0 && <span className="tabular-nums">{reactions.laugh}</span>}
              </button>
              <button
                type="button"
                onClick={() => addReaction(videoId, "fire")}
                className={`flex items-center justify-center gap-1 rounded py-1.5 text-xs font-semibold text-white ring-1 transition active:scale-95 ${
                  hasReacted(videoId, "fire")
                    ? "bg-orange-500/30 ring-orange-400"
                    : "bg-white/10 ring-transparent"
                }`}
              >
                🔥 {reactions.fire > 0 && <span className="tabular-nums">{reactions.fire}</span>}
              </button>
            </div>

            <div className="space-y-1 text-xs">
              <button
                type="button"
                onClick={handleBookmarkMoment}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-neutral-200 hover:bg-white/10"
              >
                {bookmarked ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                {bookmarked ? "Bookmarked!" : "Bookmark Moment"}
              </button>
              <button
                type="button"
                onClick={handleShareTimestamp}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-neutral-200 hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
                {copied ? "Link Copied!" : "Share Timestamp"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSleepEnded(false);
                  setSleepIdx((i) => (i + 1) % SLEEP_OPTIONS.length);
                }}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-neutral-200 hover:bg-white/10"
              >
                <Timer className="h-3.5 w-3.5" />
                Sleep Timer: {sleepMinutes > 0 ? `${sleepMinutes}m` : "Off"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuSafe(false);
                  setSleepEnded(false);
                  setDimMode((v) => !v);
                }}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-neutral-200 hover:bg-white/10"
              >
                <Moon className="h-3.5 w-3.5" />
                {dimMode ? "Brighten Screen" : "Dim Mode"}
              </button>
              <button
                type="button"
                onClick={handleMiniPlayer}
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-neutral-200 hover:bg-white/10"
              >
                <PictureInPicture2 className="h-3.5 w-3.5" />
                Mini-Player
              </button>
              <a
                href={reportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-red-300 hover:bg-red-500/20"
              >
                <Flag className="h-3.5 w-3.5" />
                Report / Request Sub
              </a>
            </div>
          </div>
        )}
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
