export function isMobileViewport(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(max-width: 1023px)").matches ||
    window.matchMedia("(pointer: coarse)").matches
  );
}

interface WebkitFullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface WebkitFullscreenDocument extends Document {
  webkitExitFullscreen?: () => Promise<void> | void;
  webkitFullscreenElement?: Element | null;
}

interface LockableScreenOrientation extends ScreenOrientation {
  lock?: (orientation: string) => Promise<void>;
}

/**
 * Enters fullscreen and locks device orientation to landscape when supported.
 * Returns `true` if a CSS portrait->landscape rotation fallback is needed
 * (e.g., portrait mobile viewport where ScreenOrientation.lock is rejected/unsupported).
 */
export async function enterMobileLandscapeFullscreen(
  element: HTMLElement | null,
): Promise<{ enteredFullscreen: boolean; needsCssLandscape: boolean }> {
  if (typeof window === "undefined") {
    return { enteredFullscreen: false, needsCssLandscape: false };
  }

  let enteredFullscreen = false;
  const fsTarget = element as WebkitFullscreenElement | null;

  try {
    if (fsTarget) {
      if (typeof fsTarget.requestFullscreen === "function") {
        await fsTarget.requestFullscreen();
        enteredFullscreen = true;
      } else if (typeof fsTarget.webkitRequestFullscreen === "function") {
        await fsTarget.webkitRequestFullscreen();
        enteredFullscreen = true;
      }
    }
  } catch {
    enteredFullscreen = Boolean(document.fullscreenElement);
  }

  let orientationLocked = false;
  try {
    const orientation = window.screen
      ?.orientation as LockableScreenOrientation | undefined;
    if (orientation && typeof orientation.lock === "function") {
      await orientation.lock("landscape");
      orientationLocked = true;
    }
  } catch {
    orientationLocked = false;
  }

  const stillPortrait = window.innerHeight > window.innerWidth;
  const needsCssLandscape =
    isMobileViewport() && !orientationLocked && stillPortrait;

  return { enteredFullscreen, needsCssLandscape };
}

/**
 * Triggered directly inside a user's Play click on mobile so browser user-activation
 * permits entering Fullscreen + locking orientation to Landscape during navigation.
 */
export function triggerMobilePlayFullscreen(): void {
  if (!isMobileViewport() || typeof document === "undefined") return;
  void enterMobileLandscapeFullscreen(document.documentElement);
}

/**
 * Unlocks orientation back to natural portrait and exits fullscreen cleanly.
 */
export async function exitMobileLandscapeFullscreen(): Promise<void> {
  if (typeof window === "undefined") return;

  try {
    const orientation = window.screen
      ?.orientation as LockableScreenOrientation | undefined;
    if (orientation && typeof orientation.unlock === "function") {
      orientation.unlock();
    }
  } catch {
    // Ignore orientation unlock errors on desktop/iOS.
  }

  const doc = document as WebkitFullscreenDocument;
  try {
    if (doc.fullscreenElement && typeof doc.exitFullscreen === "function") {
      await doc.exitFullscreen();
    } else if (
      doc.webkitFullscreenElement &&
      typeof doc.webkitExitFullscreen === "function"
    ) {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore fullscreen exit errors.
  }
}
