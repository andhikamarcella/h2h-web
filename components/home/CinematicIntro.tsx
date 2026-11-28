"use client";

import React, { useEffect, useState } from "react";
import { Heart, SkipForward, Sparkles } from "lucide-react";

const INTRO_PHRASES = [
  "EVERY HEART HAS A STORY.",
  "CONNECTED THROUGH HEARTS.",
  "WELCOME TO THE H2H UNIVERSE.",
];

export function CinematicIntro() {
  const [visible, setVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = window.sessionStorage.getItem("h2h-intro-seen");
    if (reduced || seen === "1") return;

    const t0 = window.setTimeout(() => setVisible(true), 0);
    const t1 = window.setTimeout(() => setStep(1), 1150);
    const t2 = window.setTimeout(() => setStep(2), 2300);
    const t3 = window.setTimeout(() => {
      window.sessionStorage.setItem("h2h-intro-seen", "1");
      setVisible(false);
    }, 3900);

    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  const dismiss = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem("h2h-intro-seen", "1");
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="H2H Universe Welcome Intro"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-br from-sky-200/95 via-white/95 to-yellow-100/95 px-6 backdrop-blur-2xl"
    >
      <button
        type="button"
        onClick={dismiss}
        className="glass-pill absolute top-6 right-6 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] shadow hover:bg-white cursor-pointer"
      >
        Skip Intro <SkipForward className="h-3.5 w-3.5 text-sky-500" />
      </button>

      <div className="flex max-w-2xl flex-col items-center text-center">
        <div className="animate-pulse-soft mb-6 flex h-20 w-20 items-center justify-center rounded-[2rem] bg-gradient-to-br from-sky-400 via-cyan-300 to-yellow-300 shadow-2xl ring-4 ring-white">
          <Heart className="h-10 w-10 fill-white text-white" />
        </div>

        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white bg-white/80 px-4 py-1 text-xs font-extrabold tracking-[0.22em] text-sky-600 uppercase shadow-xs">
          <Sparkles className="h-3.5 w-3.5 text-yellow-500" />
          Hearts2Hearts · S2U
        </p>

        <h2 className="font-display min-h-[4.5rem] text-3xl font-bold tracking-tight text-[#162442] transition-opacity duration-500 sm:text-5xl">
          {INTRO_PHRASES[step]}
        </h2>

        <div className="mt-6 flex items-center gap-2">
          {INTRO_PHRASES.map((phrase, idx) => (
            <span
              key={phrase}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx <= step ? "w-8 bg-sky-500" : "w-2 bg-sky-200"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
