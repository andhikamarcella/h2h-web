"use client";

import React, { useEffect, useState } from "react";
import { HeartflixLogo } from "./HeartflixLogo";

const INTRO_SESSION_KEY = "heartflix_intro_played";

const SPECTRUM_BARS = [
  { left: "12%", color: "#b20710", width: "3px", delay: "0ms" },
  { left: "22%", color: "#e50914", width: "5px", delay: "35ms" },
  { left: "31%", color: "#ff2a36", width: "2px", delay: "60ms" },
  { left: "40%", color: "#ff6b35", width: "4px", delay: "20ms" },
  { left: "49%", color: "#e50914", width: "7px", delay: "10ms" },
  { left: "56%", color: "#7dd3fc", width: "3px", delay: "45ms" },
  { left: "65%", color: "#e50914", width: "5px", delay: "25ms" },
  { left: "74%", color: "#ff9f1c", width: "3px", delay: "55ms" },
  { left: "83%", color: "#b20710", width: "4px", delay: "30ms" },
  { left: "90%", color: "#38bdf8", width: "2px", delay: "50ms" },
];

type IntroPhase = "idle" | "ribbon" | "wordmark" | "warp" | "exiting" | "done";

export function HeartflixIntro() {
  const [phase, setPhase] = useState<IntroPhase>("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Never block direct video player links with the splash intro
    if (window.location.pathname.startsWith("/watch/player/")) {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      return;
    }

    const alreadyPlayed =
      window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1";
    if (alreadyPlayed) {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      const t0 = window.setTimeout(() => setPhase("exiting"), 80);
      const t1 = window.setTimeout(() => {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
        setPhase("done");
      }, 480);
      return () => {
        window.clearTimeout(t0);
        window.clearTimeout(t1);
      };
    }

    // Mark session storage only once animation is visibly running so aborted transition mounts never suppress the splash
    const tStart = window.setTimeout(() => setPhase("ribbon"), 16);
    const tWordmark = window.setTimeout(() => {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      setPhase("wordmark");
    }, 480);
    const tWarp = window.setTimeout(() => setPhase("warp"), 1300);
    const tExit = window.setTimeout(() => setPhase("exiting"), 1800);
    const tDone = window.setTimeout(() => {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      setPhase("done");
    }, 2200);

    return () => {
      window.clearTimeout(tStart);
      window.clearTimeout(tWordmark);
      window.clearTimeout(tWarp);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  return (
    <div
      data-testid="heartflix-intro"
      onClick={() => {
        if (typeof window !== "undefined") {
          window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
        }
        setPhase("done");
      }}
      role="presentation"
      aria-label="Heartflix Intro"
      className={`fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-black select-none ${
        phase === "exiting" ? "hf-intro-curtain-exit pointer-events-none" : ""
      }`}
    >
      {/* Subtle Netflix Crimson Floor Glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{
          background:
            "radial-gradient(circle at 50% 52%, rgba(229,9,20,0.22) 0%, rgba(178,7,16,0.08) 38%, rgba(0,0,0,1) 74%)",
        }}
      />

      {/* Phase 3: Netflix Vertical Spectrum Ribbon Light Streaks */}
      {(phase === "warp" || phase === "exiting") && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {SPECTRUM_BARS.map((bar, idx) => (
            <span
              key={idx}
              className="hf-intro-spectrum absolute top-0 bottom-0 block rounded-full blur-[1px]"
              style={{
                left: bar.left,
                width: bar.width,
                background: `linear-gradient(180deg, transparent 0%, ${bar.color} 28%, ${bar.color} 72%, transparent 100%)`,
                animationDelay: bar.delay,
              }}
            />
          ))}
        </div>
      )}

      {/* Center Stage: Netflix Ribbon H -> HEARTFLIX + H2H Crest -> Camera Warp */}
      <div
        className={`relative z-10 flex flex-col items-center px-6 ${
          phase === "warp" || phase === "exiting" ? "hf-intro-warp" : ""
        }`}
      >
        {phase === "ribbon" && (
          <div className="hf-intro-ribbon relative flex h-28 w-24 items-center justify-center sm:h-36 sm:w-28">
            {/* Three-bar Netflix-style crimson ribbon forming iconic 'H' */}
            <span
              className="absolute left-3 h-full w-5 rounded-[2px] shadow-[0_0_26px_rgba(229,9,20,0.85)] sm:w-6"
              style={{
                background:
                  "linear-gradient(180deg, #ff2b37 0%, #e50914 48%, #9b060d 100%)",
              }}
            />
            <span
              className="h-5 w-14 rounded-[2px] shadow-[0_0_20px_rgba(0,0,0,0.9)] sm:h-6 sm:w-16"
              style={{
                background:
                  "linear-gradient(90deg, #9b060d 0%, #e50914 50%, #9b060d 100%)",
              }}
            />
            <span
              className="absolute right-3 h-full w-5 rounded-[2px] shadow-[0_0_26px_rgba(229,9,20,0.85)] sm:w-6"
              style={{
                background:
                  "linear-gradient(180deg, #ff2b37 0%, #e50914 48%, #9b060d 100%)",
              }}
            />
          </div>
        )}

        {(phase === "wordmark" || phase === "warp" || phase === "exiting") && (
          <div className="hf-intro-wordmark flex flex-col items-center">
            <div className="flex items-center gap-3.5 sm:gap-5">
              <HeartflixLogo className="h-10 w-auto drop-shadow-[0_0_28px_rgba(229,9,20,0.65)] sm:h-14 md:h-16" />
              <span
                className="h-8 w-[2px] bg-white/35 sm:h-11"
                aria-hidden="true"
              />
              <img
                src="/images/h2h-crest-logo.png"
                alt="Hearts2Hearts"
                width={72}
                height={72}
                className="-mx-2 h-14 w-14 object-contain drop-shadow-[0_0_22px_rgba(125,211,252,0.4)] sm:h-20 sm:w-20"
              />
            </div>
            <p className="mt-3 text-[10px] font-bold tracking-[0.38em] text-neutral-400 uppercase sm:text-xs">
              HEARTS2HEARTS STREAMING UNIVERSE
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
