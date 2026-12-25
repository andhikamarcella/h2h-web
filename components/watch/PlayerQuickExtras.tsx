"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Flag, PictureInPicture2, Share2 } from "lucide-react";
import { useWatch } from "./WatchContext";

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
  const { openMiniPlayer, reactionsByVideo, addReaction } = useWatch();
  const [copied, setCopied] = useState(false);
  const reactions = reactionsByVideo[videoId] ?? { heart: 0, laugh: 0, fire: 0 };

  const handleMiniPlayer = () => {
    openMiniPlayer({
      videoId,
      title,
      startSeconds: Math.max(0, Math.floor(getCurrentTime() || 0)),
    });
    router.push("/watch");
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
  );
}
