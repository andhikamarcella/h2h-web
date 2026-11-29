"use client";

import React, { useEffect, useState, type CSSProperties } from "react";
import { HeartflixLogo } from "./HeartflixLogo";

const INTRO_SESSION_KEY = "heartflix_intro_played";

/**
 * Multi-depth HD vertical optical light curtains mirroring Netflix's iconic
 * "Tudum" spectrum dissolve (crimson core + amber + cobalt + H2H ice-blue streaks).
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
  { left: "4%", coreColor: "#b20710", haloColor: "rgba(178,7,16,0.45)", coreWidth: "2px", haloWidth: "26px", delay: "120ms", drift: "-42px", opacity: 0.72 },
  { left: "9%", coreColor: "#e50914", haloColor: "rgba(229,9,20,0.55)", coreWidth: "3px", haloWidth: "38px", delay: "60ms", drift: "-34px", opacity: 0.88 },
  { left: "14%", coreColor: "#ff5c39", haloColor: "rgba(255,92,57,0.42)", coreWidth: "2px", haloWidth: "22px", delay: "95ms", drift: "-26px", opacity: 0.78 },
  { left: "19%", coreColor: "#ffffff", haloColor: "rgba(229,9,20,0.65)", coreWidth: "2px", haloWidth: "32px", delay: "35ms", drift: "-22px", opacity: 0.92 },
  { left: "24%", coreColor: "#ff2632", haloColor: "rgba(229,9,20,0.6)", coreWidth: "4px", haloWidth: "46px", delay: "75ms", drift: "-18px", opacity: 0.9 },
  { left: "29%", coreColor: "#38bdf8", haloColor: "rgba(56,189,248,0.48)", coreWidth: "2px", haloWidth: "30px", delay: "105ms", drift: "-14px", opacity: 0.85 },
  { left: "34%", coreColor: "#2563eb", haloColor: "rgba(37,99,235,0.45)", coreWidth: "3px", haloWidth: "36px", delay: "50ms", drift: "-10px", opacity: 0.8 },
  { left: "39%", coreColor: "#ffb703", haloColor: "rgba(255,159,28,0.45)", coreWidth: "2px", haloWidth: "28px", delay: "85ms", drift: "-7px", opacity: 0.84 },
  { left: "43%", coreColor: "#ffffff", haloColor: "rgba(229,9,20,0.75)", coreWidth: "3px", haloWidth: "54px", delay: "15ms", drift: "-5px", opacity: 0.98 },
  { left: "47%", coreColor: "#e50914", haloColor: "rgba(229,9,20,0.8)", coreWidth: "5px", haloWidth: "68px", delay: "0ms", drift: "-2px", opacity: 1 },
  { left: "51%", coreColor: "#ffffff", haloColor: "rgba(125,211,252,0.7)", coreWidth: "3px", haloWidth: "52px", delay: "20ms", drift: "3px", opacity: 0.98 },
  { left: "55%", coreColor: "#e50914", haloColor: "rgba(229,9,20,0.75)", coreWidth: "4px", haloWidth: "60px", delay: "40ms", drift: "6px", opacity: 0.95 },
  { left: "60%", coreColor: "#7dd3fc", haloColor: "rgba(125,211,252,0.52)", coreWidth: "2px", haloWidth: "34px", delay: "65ms", drift: "10px", opacity: 0.9 },
  { left: "65%", coreColor: "#ec4899", haloColor: "rgba(236,72,153,0.42)", coreWidth: "2px", haloWidth: "28px", delay: "90ms", drift: "14px", opacity: 0.8 },
  { left: "70%", coreColor: "#ff3842", haloColor: "rgba(229,9,20,0.62)", coreWidth: "4px", haloWidth: "44px", delay: "45ms", drift: "18px", opacity: 0.92 },
  { left: "75%", coreColor: "#ff8c24", haloColor: "rgba(255,140,36,0.46)", coreWidth: "2px", haloWidth: "30px", delay: "80ms", drift: "22px", opacity: 0.84 },
  { left: "80%", coreColor: "#ffffff", haloColor: "rgba(229,9,20,0.58)", coreWidth: "2px", haloWidth: "36px", delay: "55ms", drift: "28px", opacity: 0.9 },
  { left: "85%", coreColor: "#38bdf8", haloColor: "rgba(56,189,248,0.45)", coreWidth: "3px", haloWidth: "32px", delay: "100ms", drift: "32px", opacity: 0.85 },
  { left: "90%", coreColor: "#e50914", haloColor: "rgba(178,7,16,0.52)", coreWidth: "3px", haloWidth: "40px", delay: "70ms", drift: "38px", opacity: 0.86 },
  { left: "95%", coreColor: "#9b060d", haloColor: "rgba(155,6,13,0.42)", coreWidth: "2px", haloWidth: "24px", delay: "115ms", drift: "44px", opacity: 0.7 },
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
      const t0 = window.setTimeout(() => setPhase("exiting"), 120);
      const t1 = window.setTimeout(() => {
        window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
        setPhase("done");
      }, 520);
      return () => {
        window.clearTimeout(t0);
        window.clearTimeout(t1);
      };
    }

    // Deliberate cinema timing:
    // Beat 0 (16–360ms): Pitch-black theater silence
    // Beat 1 (360–1280ms): HD Vector Crimson 'H' ribbon + dramatic pause
    // Beat 2 (1280–2520ms): Crisp High-DPI HEARTFLIX | H2H Crest + pause (~1.24s)
    // Beat 3 (2520–3520ms): Optical HD vertical light-beam spectrum tunnel
    // Beat 4 (3520–3960ms): Silky dark fade to Heartflix Hero
    const tHold = window.setTimeout(() => setPhase("hold"), 16);
    const tRibbon = window.setTimeout(() => setPhase("ribbon"), 360);
    const tWordmark = window.setTimeout(() => {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      setPhase("wordmark");
    }, 1280);
    const tBeams = window.setTimeout(() => setPhase("beams"), 2520);
    const tExit = window.setTimeout(() => setPhase("exiting"), 3520);
    const tDone = window.setTimeout(() => {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      setPhase("done");
    }, 3960);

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
      className={`fixed inset-0 z-[90] flex items-center justify-center overflow-hidden bg-black select-none ${
        phase === "exiting" ? "hf-intro-curtain-exit pointer-events-none" : ""
      }`}
    >
      {/* Multi-stop Netflix Crimson Floor & Cinema Radial Glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-700"
        style={{
          opacity: phase === "hold" ? 0.35 : 0.92,
          background:
            "radial-gradient(ellipse 70% 54% at 50% 52%, rgba(229,9,20,0.28) 0%, rgba(178,7,16,0.1) 42%, rgba(12,18,32,0.28) 65%, rgba(0,0,0,1) 86%)",
        }}
      />

      {/* Beat 3: True HD Optical Light-Beam Spectrum Curtains ("Cahaya Cahaya" Netflix App Reveal) */}
      {(phase === "beams" || phase === "exiting") && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen">
          {HD_LIGHT_BEAMS.map((beam, idx) => (
            <div
              key={idx}
              className="hf-intro-spectrum absolute -top-[18%] -bottom-[18%] flex items-stretch justify-center"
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
              {/* Soft optical bloom halo */}
              <span
                className="absolute inset-0"
                style={{
                  background: `radial-gradient(ellipse 50% 52% at 50% 50%, ${beam.haloColor} 0%, transparent 72%)`,
                }}
              />
              {/* Crisp high-resolution inner light filament */}
              <span
                className="relative h-full"
                style={{
                  width: beam.coreWidth,
                  background: `linear-gradient(180deg, transparent 0%, ${beam.coreColor} 22%, #ffffff 50%, ${beam.coreColor} 78%, transparent 100%)`,
                  boxShadow: `0 0 12px ${beam.coreColor}`,
                }}
              />
            </div>
          ))}
        </div>
      )}

      {/* Center Cinema Stage */}
      <div className="relative z-10 flex flex-col items-center px-6">
        {/* Beat 1 & Beat 3 Vector 'H' Emblem: Razor-sharp SVG stays 100% HD even through 9x zoom */}
        {(phase === "ribbon" || phase === "beams") && (
          <div
            className={`flex items-center justify-center ${
              phase === "ribbon"
                ? "hf-intro-ribbon"
                : "hf-intro-vector-zoom absolute inset-0"
            }`}
          >
            <svg
              viewBox="0 0 160 180"
              className="h-32 w-28 drop-shadow-[0_0_38px_rgba(229,9,20,0.75)] sm:h-40 sm:w-36"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="hfBarLeft" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff3b47" />
                  <stop offset="48%" stopColor="#e50914" />
                  <stop offset="100%" stopColor="#7a040a" />
                </linearGradient>
                <linearGradient id="hfBarMid" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8e050c" />
                  <stop offset="50%" stopColor="#e50914" />
                  <stop offset="100%" stopColor="#8e050c" />
                </linearGradient>
                <linearGradient id="hfBarRight" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff4a55" />
                  <stop offset="50%" stopColor="#e50914" />
                  <stop offset="100%" stopColor="#6f0308" />
                </linearGradient>
              </defs>
              {/* Left 3D Metallic Crimson Pillar */}
              <polygon
                points="24,14 56,14 56,166 24,166"
                fill="url(#hfBarLeft)"
              />
              {/* Specular edge highlight */}
              <rect x="24" y="14" width="3" height="152" fill="#ff9ca3" opacity="0.55" />
              {/* Center Ribbon Crossbar */}
              <polygon
                points="56,74 104,74 104,106 56,106"
                fill="url(#hfBarMid)"
              />
              {/* Subtle fold shadow */}
              <polygon
                points="56,74 68,74 56,106"
                fill="#000000"
                opacity="0.32"
              />
              {/* Right 3D Metallic Crimson Pillar */}
              <polygon
                points="104,14 136,14 136,166 104,166"
                fill="url(#hfBarRight)"
              />
              <rect x="133" y="14" width="3" height="152" fill="#ffb3b8" opacity="0.48" />
            </svg>
          </div>
        )}

        {/* Beat 2: Sharp High-DPI Wordmark + Original Sky-Blue H2H Crest (NEVER stretched into pixels) */}
        {(phase === "wordmark" || phase === "beams") && (
          <div
            className={`relative overflow-hidden px-4 py-3 ${
              phase === "wordmark"
                ? "hf-intro-wordmark"
                : "hf-intro-wordmark-dissolve"
            }`}
          >
            {/* Subtle Cinema Sheen Sweep across crisp wordmark */}
            {phase === "wordmark" && (
              <span
                className="hf-cinema-glint pointer-events-none absolute inset-y-0 left-0 w-24"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.18) 50%, transparent 100%)",
                }}
              />
            )}

            <div className="relative flex flex-col items-center">
              <div className="flex items-center gap-3.5 sm:gap-5">
                <HeartflixLogo className="h-10 w-auto drop-shadow-[0_0_24px_rgba(229,9,20,0.62)] sm:h-14 md:h-16" />
                <span
                  className="h-8 w-[1.5px] bg-white/40 sm:h-11"
                  aria-hidden="true"
                />
                <img
                  src="/images/h2h-crest-logo.png"
                  alt="Hearts2Hearts"
                  width={80}
                  height={80}
                  className="-mx-2 h-14 w-14 object-contain drop-shadow-[0_0_22px_rgba(125,211,252,0.45)] sm:h-20 sm:w-20"
                />
              </div>
              <p className="mt-3.5 text-[10px] font-bold tracking-[0.42em] text-neutral-300 uppercase sm:text-xs">
                HEARTS2HEARTS STREAMING UNIVERSE
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Skip Intro Control */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          dismissIntro();
        }}
        className="absolute right-5 bottom-6 z-20 rounded-xs border border-white/25 bg-black/55 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-neutral-300 uppercase backdrop-blur-sm transition hover:border-white hover:bg-white/15 hover:text-white sm:right-8 sm:bottom-8"
      >
        Skip Intro
      </button>
    </div>
  );
}
