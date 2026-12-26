"use client";

import { useEffect, useRef, useState } from "react";

interface HeartflixAndroidBridge {
  setSystemBarsVisible?: (visible: boolean) => void;
}

function getAndroidBridge(): HeartflixAndroidBridge | undefined {
  if (typeof window === "undefined") return undefined;
  return (window as unknown as { HeartflixAndroid?: HeartflixAndroidBridge })
    .HeartflixAndroid;
}

/**
 * Shared scroll-aware auto-hide controller for mobile top header, bottom bar ("hotbar"),
 * floating buttons, and Android APK system bars.
 * - Always visible near top of page (scrollY < 56).
 * - Smoothly hides when scrolling down so content is never blocked.
 * - Smoothly reappears as soon as the user scrolls up (delta < -6).
 */
export function useAutoHideChrome(enabled = true) {
  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);
  const hiddenRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    const setBars = (nextHidden: boolean) => {
      if (hiddenRef.current === nextHidden) return;
      hiddenRef.current = nextHidden;
      setHidden(nextHidden);
      // Also auto-close / restore Android APK system hotbar when scrolling on mobile
      if (window.innerWidth < 768) {
        getAndroidBridge()?.setSystemBarsVisible?.(!nextHidden);
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const y = Math.max(0, window.scrollY || 0);
        const delta = y - lastYRef.current;

        if (y < 56) {
          setBars(false);
        } else if (delta > 12 && y > 110) {
          setBars(true);
        } else if (delta < -8) {
          setBars(false);
        }
        lastYRef.current = y;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [enabled]);

  return hidden;
}
