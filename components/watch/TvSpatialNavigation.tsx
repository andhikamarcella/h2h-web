"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

declare global {
  interface Window {
    HeartflixDesktop?: {
      platform?: string;
      toggleFullscreen?: () => void;
    };
    HeartflixAndroid?: {
      isTv?: () => boolean;
      platform?: string;
      exitApp?: () => void;
      openExternal?: (url: string) => void;
      configureServer?: () => void;
    };
    __heartflixHandleBack?: () => boolean;
    __heartflixActivateFocused?: () => boolean;
  }
}

type Direction = "up" | "down" | "left" | "right";

const FOCUSABLE_SELECTOR = [
  "a[href]:not([tabindex='-1'])",
  "button:not([disabled]):not([tabindex='-1'])",
  "input:not([disabled]):not([type='hidden']):not([tabindex='-1'])",
  "select:not([disabled]):not([tabindex='-1'])",
  "[role='button']:not([aria-disabled='true']):not([tabindex='-1'])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

function detectPlatform(): "tv" | "android" | "desktop" | "web" {
  if (typeof window === "undefined") return "web";
  const params = new URLSearchParams(window.location.search);
  const override = params.get("platform");
  if (override === "tv" || override === "android" || override === "desktop") {
    return override;
  }

  try {
    if (window.HeartflixAndroid?.isTv?.()) return "tv";
    if (window.HeartflixAndroid) return "android";
    if (window.HeartflixDesktop) return "desktop";
  } catch {
    // Ignore native bridge access issues.
  }

  const ua = window.navigator.userAgent || "";
  if (/Android TV|GoogleTV|BRAVIA|AFT|SHIELD|Nexus Player|CrKey|\bTV\b/i.test(ua)) {
    return "tv";
  }
  if (/Android/i.test(ua)) {
    return "android";
  }
  if (/Electron/i.test(ua)) {
    return "desktop";
  }
  return "web";
}

function isElementVisible(el: HTMLElement): boolean {
  if (!el.isConnected) return false;
  if (el.getAttribute("aria-hidden") === "true") return false;
  const style = window.getComputedStyle(el);
  if (
    style.display === "none" ||
    style.visibility === "hidden" ||
    style.pointerEvents === "none" ||
    parseFloat(style.opacity || "1") === 0
  ) {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width >= 6 && rect.height >= 6;
}

function getActiveScopeRoot(): HTMLElement {
  const dialogs = Array.from(
    document.querySelectorAll<HTMLElement>("[role='dialog'], [data-hf-modal='true']"),
  ).filter(isElementVisible);

  if (dialogs.length > 0) {
    return dialogs[dialogs.length - 1];
  }
  return document.body;
}

function getFocusableElements(scope: HTMLElement): HTMLElement[] {
  return Array.from(scope.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => {
      if (!isElementVisible(el)) return false;
      // Ignore invisible clipped controls outside hidden modals
      const rect = el.getBoundingClientRect();
      if (rect.right < -2400 || rect.left > window.innerWidth + 2400) return false;
      return true;
    },
  );
}

function findNextElement(
  current: HTMLElement | null,
  dir: Direction,
  candidates: HTMLElement[],
): HTMLElement | null {
  if (candidates.length === 0) return null;
  if (!current || !candidates.includes(current)) {
    // Default initial focus when pressing D-pad from neutral state
    const heroPlay = candidates.find(
      (el) =>
        el.tagName === "A" &&
        (el.textContent?.trim().startsWith("Play") ||
          el.getAttribute("aria-label")?.toLowerCase().includes("play")),
    );
    return heroPlay ?? candidates[0];
  }

  const cRect = current.getBoundingClientRect();
  const cx = cRect.left + cRect.width / 2;
  const cy = cRect.top + cRect.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const el of candidates) {
    if (el === current) continue;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const dx = x - cx;
    const dy = y - cy;

    let valid = false;
    let primary = 0;
    let orthogonal = 0;

    if (dir === "left") {
      valid = dx < -8;
      primary = -dx;
      orthogonal = Math.abs(dy);
    } else if (dir === "right") {
      valid = dx > 8;
      primary = dx;
      orthogonal = Math.abs(dy);
    } else if (dir === "up") {
      valid = dy < -8;
      primary = -dy;
      orthogonal = Math.abs(dx);
    } else if (dir === "down") {
      valid = dy > 8;
      primary = dy;
      orthogonal = Math.abs(dx);
    }

    if (!valid) continue;

    // Heavily weight staying within the same horizontal rail for left/right,
    // and nearest vertical band for up/down — matching Netflix TV 10-foot navigation.
    const orthoPenalty = dir === "left" || dir === "right" ? 3.2 : 1.15;
    // Slight tie-breaker bonus for overlapping orthogonal bands
    const overlapsRow =
      (dir === "left" || dir === "right") &&
      Math.min(cRect.bottom, r.bottom) - Math.max(cRect.top, r.top) > 4;
    const bandBonus = overlapsRow ? -160 : 0;

    const score = primary + orthogonal * orthoPenalty + bandBonus;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }

  return best;
}

/**
 * Unifies Desktop keyboard, Android touch, and Google TV / Android TV D-Pad remote navigation
 * without altering the pixel layout of the Heartflix Netflix UI.
 */
export function TvSpatialNavigation() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    const platform = detectPlatform();
    root.setAttribute("data-hf-platform", platform);

    if (platform === "tv") {
      root.setAttribute("data-hf-input", "dpad");
    }

    const markPointer = () => {
      if (root.getAttribute("data-hf-input") === "dpad") {
        root.setAttribute("data-hf-input", "pointer");
      }
    };

    const handleGlobalBack = (): boolean => {
      const dialogs = Array.from(
        document.querySelectorAll<HTMLElement>("[role='dialog'], [data-hf-modal='true']"),
      ).filter(isElementVisible);

      if (dialogs.length > 0) {
        window.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
        return true;
      }

      if (pathname.startsWith("/watch/player/")) {
        window.dispatchEvent(
          new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
        return true;
      }

      if (pathname !== "/watch") {
        router.back();
        return true;
      }

      return false;
    };

    window.__heartflixHandleBack = handleGlobalBack;

    window.__heartflixActivateFocused = (): boolean => {
      const scope = getActiveScopeRoot();
      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl &&
        activeEl !== document.body &&
        scope.contains(activeEl) &&
        isElementVisible(activeEl)
      ) {
        activeEl.click();
        return true;
      }
      const candidates = getFocusableElements(scope);
      const fallback = findNextElement(null, "down", candidates);
      if (fallback) {
        fallback.focus({ preventScroll: true });
        fallback.click();
        return true;
      }
      return false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTextInput = Boolean(
        target &&
          (target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA" ||
            target.tagName === "SELECT" ||
            target.isContentEditable),
      );

      // F11 toggles fullscreen cleanly across Desktop Electron & browsers
      if (e.key === "F11") {
        if (window.HeartflixDesktop?.toggleFullscreen) {
          e.preventDefault();
          window.HeartflixDesktop.toggleFullscreen();
          return;
        }
      }

      // Remote / hardware Back key handling (GoBack, BrowserBack, Backspace outside text fields)
      if (
        e.key === "GoBack" ||
        e.key === "BrowserBack" ||
        (e.key === "Backspace" && !isTextInput)
      ) {
        const handled = handleGlobalBack();
        if (handled) {
          e.preventDefault();
        }
        return;
      }

      // Let text inputs behave normally unless Escape is pressed
      if (isTextInput && e.key !== "ArrowDown" && e.key !== "ArrowUp") {
        return;
      }

      const dirMap: Record<string, Direction | undefined> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
      };
      const dir = dirMap[e.key];
      if (!dir) return;

      // Player & Shorts own their directional shortcuts unless an overlay modal/menu is open
      const dialogs = Array.from(
        document.querySelectorAll<HTMLElement>(
          "[role='dialog'], [data-hf-modal='true'], [data-hf-hud-menu='true']",
        ),
      ).filter(isElementVisible);

      const isPlayerRoute = pathname.startsWith("/watch/player/");
      const isShortsRoute = pathname.startsWith("/watch/shorts");

      if ((isPlayerRoute || isShortsRoute) && dialogs.length === 0) {
        if (isShortsRoute) return;
        // Inside player without open menus, allow Left/Right to seek unless focus is on HUD buttons
        const activeEl = document.activeElement as HTMLElement | null;
        const onHudButton = Boolean(
          activeEl &&
            activeEl !== document.body &&
            activeEl.closest("[data-hf-player-hud='true']"),
        );
        if (!onHudButton && (dir === "left" || dir === "right")) {
          return;
        }
      }

      root.setAttribute("data-hf-input", "dpad");
      const scope =
        dialogs.length > 0 ? dialogs[dialogs.length - 1] : getActiveScopeRoot();
      const candidates = getFocusableElements(scope);
      const current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;

      const next = findNextElement(current, dir, candidates);
      if (next) {
        e.preventDefault();
        next.focus({ preventScroll: true });
        next.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center",
        });
      }
    };

    window.addEventListener("pointerdown", markPointer, { passive: true });
    window.addEventListener("mousemove", markPointer, { passive: true });
    window.addEventListener("keydown", onKeyDown, true);

    return () => {
      delete window.__heartflixHandleBack;
      window.removeEventListener("pointerdown", markPointer);
      window.removeEventListener("mousemove", markPointer);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [pathname, router]);

  return null;
}
