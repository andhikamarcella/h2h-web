"use client";

import React, { useEffect, useState, type CSSProperties } from "react";
import { HeartflixLogo, HeartflixRibbon } from "./HeartflixLogo";

const INTRO_SESSION_KEY = "heartflix_intro_played";

/**
 * Lightweight GPU-composited optical spectrum beams (transform + opacity only).
 * 10 crisp beams deliver the authentic Netflix "Tudum" prism dissolve at locked 60fps on laptops.
 */
const HD_LIGHT_BEAMS: {
  left: string;
  coreColor: string;
  haloColor: string;
  coreWidth: string;
  haloWidth: string;
  delay: string;
  drift: string;
  opacity: number;
}[] = [
  { left: "10%", coreColor: "#b20710", haloColor: "rgba(178,7,16,0.38)", coreWidth: "2px", haloWidth: "30px", delay: "70ms", drift: "-36px", opacity: 0.8 },
  { left: "21%", coreColor: "#e50914", haloColor: "rgba(229,9,20,0.48)", coreWidth: "3px", haloWidth: "42px", delay: "35ms", drift: "-24px", opacity: 0.9 },
  { left: "31%", coreColor: "#38bdf8", haloColor: "rgba(56,189,248,0.36)", coreWidth: "2px", haloWidth: "32px", delay: "60ms", drift: "-14px", opacity: 0.82 },
  { left: "40%", coreColor: "#ffffff", haloColor: "rgba(229,9,20,0.62)", coreWidth: "3px", haloWidth: "52px", delay: "15ms", drift: "-7px", opacity: 0.96 },
  { left: "47%", coreColor: "#e50914", haloColor: "rgba(229,9,20,0.7)", coreWidth: "4px", haloWidth: "64px", delay: "0ms", drift: "-2px", opacity: 1 },
  { left: "53%", coreColor: "#ffffff", haloColor: "rgba(125,211,252,0.58)", coreWidth: "3px", haloWidth: "50px", delay: "18ms", drift: "3px", opacity: 0.96 },
  { left: "60%", coreColor: "#e50914", haloColor: "rgba(229,9,20,0.6)", coreWidth: "4px", haloWidth: "56px", delay: "30ms", drift: "8px", opacity: 0.92 },
  { left: "70%", coreColor: "#ff7b00", haloColor: "rgba(255,123,0,0.38)", coreWidth: "2px", haloWidth: "34px", delay: "55ms", drift: "16px", opacity: 0.84 },
  { left: "80%", coreColor: "#38bdf8", haloColor: "rgba(56,189,248,0.36)", coreWidth: "2px", haloWidth: "32px", delay: "75ms", drift: "26px", opacity: 0.82 },
  { left: "90%", coreColor: "#b20710", haloColor: "rgba(178,7,16,0.4)", coreWidth: "2px", haloWidth: "34px", delay: "90ms", drift: "38px", opacity: 0.78 },
];

type IntroPhase =
  | "idle"
  | "hold"
  | "ribbon"
  | "wordmark"
  | "beams"
  | "exiting"
  | "done";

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
      const t0 = window.setTimeout(() => setPhase("exiting"), 100);
      const t1 = window.setTimeout(() => {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
        setPhase("done");
      }, 420);
      return () => {
        window.clearTimeout(t0);
        window.clearTimeout(t1);
      };
    }

    // Crisp Netflix cinema timing (~2.95s total, zero lag)
    const tHold = window.setTimeout(() => setPhase("hold"), 16);
    const tRibbon = window.setTimeout(() => setPhase("ribbon"), 240);
    const tWordmark = window.setTimeout(() => {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      setPhase("wordmark");
    }, 980);
    const tBeams = window.setTimeout(() => setPhase("beams"), 1920);
    const tExit = window.setTimeout(() => setPhase("exiting"), 2650);
    const tDone = window.setTimeout(() => {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      setPhase("done");
    }, 3020);

    return () => {
      window.clearTimeout(tHold);
      window.clearTimeout(tRibbon);
      window.clearTimeout(tWordmark);
      window.clearTimeout(tBeams);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  const dismissIntro = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    }
    setPhase("done");
  };

  return (
    <div
      data-testid="heartflix-intro"
      onClick={dismissIntro}
      role="presentation"
      aria-label="Heartflix Intro"
      className={`fixed inset-0 z-[10000] flex items-center justify-center overflow-hidden bg-black select-none ${
        phase === "exiting" ? "hf-intro-curtain-exit pointer-events-none" : ""
      }`}
    >
      {/* Netflix Crimson Floor Ambient Glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: phase === "hold" ? 0.25 : 0.9,
          background:
            "radial-gradient(ellipse 68% 52% at 50% 52%, rgba(229,9,20,0.24) 0%, rgba(178,7,16,0.08) 45%, rgba(0,0,0,1) 82%)",
        }}
      />

      {/* Beat 3: Pure GPU-accelerated Spectrum Curtains */}
      {(phase === "beams" || phase === "exiting") && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {HD_LIGHT_BEAMS.map((beam, idx) => (
            <div
              key={idx}
              className="hf-intro-spectrum absolute -top-[16%] -bottom-[16%] flex items-stretch justify-center"
              style={
                {
                  left: beam.left,
                  width: beam.haloWidth,
                  transform: "translateX(-50%)",
                  animationDelay: beam.delay,
                  opacity: beam.opacity,
                  "--beam-drift": beam.drift,
                } as CSSProperties
              }
            >
              <span
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse 50% 50% at 50% 50%, ${beam.haloColor} 0%, transparent 72%)`,
                }}
              />
              <span
                className="relative h-full"
                style={{
                  width: beam.coreWidth,
                  background: `linear-gradient(180deg, transparent 0%, ${beam.coreColor} 22%, #ffffff 50%, ${beam.coreColor} 78%, transparent 100%)`,
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Center Cinema Stage */}
      <div className="relative z-10 flex flex-col items-center px-6">
        {/* Beat 1 & Beat 3: 100% Vector 3D Crimson 'H' Ribbon (no drop-shadow filter so scaling stays razor sharp) */}
        {(phase === "ribbon" || phase === "beams") && (
          <div
            className={`flex items-center justify-center ${
              phase === "ribbon"
                ? "hf-intro-ribbon"
                : "hf-intro-vector-zoom absolute inset-0"
            }`}
          >
            <HeartflixRibbon className="h-32 w-auto sm:h-40 md:h-44" />
          </div>
        )}

        {/* Beat 2: Ultra-crisp 100% Vector HD HEARTFLIX Wordmark */}
        {(phase === "wordmark" || phase === "beams") && (
          <div
            className={`relative overflow-hidden px-4 py-3 ${
              phase === "wordmark"
                ? "hf-intro-wordmark"
                : "hf-intro-wordmark-dissolve"
            }`}
          >
            {phase === "wordmark" && (
              <span
                className="hf-cinema-glint pointer-events-none absolute inset-y-0 left-0 w-24"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)",
                }}
              />
            )}

            <div className="relative flex flex-col items-center">
              <HeartflixLogo className="h-12 w-auto sm:h-16 md:h-20" />
              <p className="mt-4 text-[10px] font-semibold tracking-[0.42em] text-neutral-300 uppercase sm:text-xs">
                HEARTS2HEARTS
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Skip Intro */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismissIntro();
        }}
        className="absolute right-5 bottom-6 z-20 rounded-[4px] border border-white/25 bg-black/70 px-3.5 py-1.5 text-[11px] font-semibold tracking-wider text-neutral-300 uppercase transition hover:border-white hover:bg-white/15 hover:text-white sm:right-8 sm:bottom-8"
      >
        Skip Intro
      </button>
    </div>
  );
}
