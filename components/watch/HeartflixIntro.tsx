"use client";

import React, { useEffect, useState } from "react";
import { HeartflixLogo, HeartflixRibbon } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";

const INTRO_SESSION_KEY = "heartflix_intro_played";

type IntroPhase = "idle" | "ribbon" | "wordmark" | "exiting" | "done";

/**
 * Lightweight GPU-only Netflix-style startup intro (~1.4s).
 * Skips immediately on click/tap, on direct player links, or when reduced motion is enabled.
 */
export function HeartflixIntro() {
  const { settings } = useWatch();
  const [phase, setPhase] = useState<IntroPhase>("idle");

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (
      settings.skipIntro ||
      window.location.pathname.startsWith("/watch/player/") ||
      window.location.pathname === "/watch/download"
    ) {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      return;
    }

    if (window.sessionStorage.getItem(INTRO_SESSION_KEY) === "1") {
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reducedMotion) {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      return;
    }

    const tRibbon = window.setTimeout(() => setPhase("ribbon"), 16);
    const tWordmark = window.setTimeout(() => {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
      setPhase("wordmark");
    }, 480);
    const tExit = window.setTimeout(() => setPhase("exiting"), 1180);
    const tDone = window.setTimeout(() => setPhase("done"), 1480);

    return () => {
      window.clearTimeout(tRibbon);
      window.clearTimeout(tWordmark);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, []);

  if (phase === "idle" || phase === "done") return null;

  const dismiss = () => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, "1");
    }
    setPhase("done");
  };

  return (
    <div
      data-testid="heartflix-intro"
      onClick={dismiss}
      role="presentation"
      aria-label="Heartflix"
      className={`fixed inset-0 z-[10000] flex items-center justify-center bg-black select-none ${
        phase === "exiting" ? "hf-intro-curtain-exit pointer-events-none" : ""
      }`}
    >
      {phase === "ribbon" && (
        <div className="hf-intro-ribbon">
          <HeartflixRibbon className="h-28 w-auto sm:h-36" />
        </div>
      )}

      {(phase === "wordmark" || phase === "exiting") && (
        <div className="hf-intro-wordmark flex flex-col items-center">
          <HeartflixLogo className="h-11 w-auto sm:h-14 md:h-16" />
        </div>
      )}
    </div>
  );
}
