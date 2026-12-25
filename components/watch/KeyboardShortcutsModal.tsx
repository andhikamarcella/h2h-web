"use client";

import React, { useEffect, useState } from "react";
import { Keyboard, X } from "lucide-react";

const SHORTCUTS = [
  { key: "/", desc: "Open Heartflix Search" },
  { key: "Space / K", desc: "Play or pause video" },
  { key: "← / →", desc: "Seek backward / forward" },
  { key: "M", desc: "Mute / unmute audio" },
  { key: "F", desc: "Toggle fullscreen" },
  { key: "C", desc: "Toggle subtitles" },
  { key: "Esc", desc: "Close open overlay or modal" },
  { key: "?", desc: "Show this shortcuts guide" },
];

export function KeyboardShortcutsModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const active = document.activeElement as HTMLElement | null;
      const isTyping =
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.tagName === "SELECT" ||
          active.isContentEditable);
      if (e.key === "Escape" && open) {
        setOpen(false);
        return;
      }
      if (!isTyping && e.key === "?" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      onClick={() => setOpen(false)}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-white/15 bg-[#181818] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-white">
            <Keyboard className="h-4 w-4 text-[#e50914]" />
            Keyboard Shortcuts
          </p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-400 hover:bg-white/10 hover:text-white"
            aria-label="Close shortcuts guide"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="mt-3 divide-y divide-white/10 text-xs">
          {SHORTCUTS.map((sc) => (
            <li key={sc.key} className="flex items-center justify-between gap-4 py-2.5">
              <span className="text-neutral-300">{sc.desc}</span>
              <kbd className="shrink-0 rounded border border-white/20 bg-black/60 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                {sc.key}
              </kbd>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
