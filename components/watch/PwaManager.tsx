"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Download, Share, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface PwaContextValue {
  isStandalone: boolean;
  canInstall: boolean;
  isIos: boolean;
  triggerInstall: () => Promise<void>;
}

const PwaContext = createContext<PwaContextValue>({
  isStandalone: false,
  canInstall: false,
  isIos: false,
  triggerInstall: async () => {},
});

export function usePwa() {
  return useContext(PwaContext);
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [iosGuideOpen, setIosGuideOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const nativeAppCheck =
      Boolean((window as { HeartflixDesktop?: unknown }).HeartflixDesktop) ||
      Boolean((window as { HeartflixAndroid?: unknown }).HeartflixAndroid);

    const standaloneCheck =
      nativeAppCheck ||
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((window.navigator as { standalone?: boolean }).standalone);
    if (standaloneCheck) {
      document.documentElement.setAttribute("data-heartflix-pwa", "standalone");
    }

    const ua = window.navigator.userAgent || "";
    const iosDevice =
      !nativeAppCheck && /iPad|iPhone|iPod/.test(ua) && !("MSStream" in window);

    const initTimer = window.setTimeout(() => {
      setIsStandalone(standaloneCheck);
      setIsIos(iosDevice);
    }, 0);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      document.documentElement.setAttribute("data-heartflix-pwa", "standalone");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);
    return () => {
      window.clearTimeout(initTimer);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const triggerInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
      }
      return;
    }
    if (isIos && !isStandalone) {
      setIosGuideOpen(true);
    }
  }, [deferredPrompt, isIos, isStandalone]);

  const canInstall = !isStandalone && (Boolean(deferredPrompt) || isIos);

  return (
    <PwaContext.Provider value={{ isStandalone, canInstall, isIos, triggerInstall }}>
      {children}

      {iosGuideOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/80 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setIosGuideOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-white/15 bg-[#181818] p-5 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/heartflix-192.png"
                  alt="Heartflix"
                  className="h-12 w-12 rounded-xl border border-white/10"
                />
                <div>
                  <p className="text-sm font-bold text-white">Install Heartflix App</p>
                  <p className="text-xs text-neutral-400">Add to iPhone / iPad Home Screen</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIosGuideOpen(false)}
                className="rounded-full p-1 text-neutral-400 hover:bg-white/10 hover:text-white"
                aria-label="Close install guide"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ol className="mt-4 space-y-2.5 text-xs text-neutral-200">
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e50914] text-[11px] font-bold">
                  1
                </span>
                <span>
                  Tap <Share className="mx-0.5 inline h-3.5 w-3.5 text-sky-400" />{" "}
                  <strong>Share</strong> in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e50914] text-[11px] font-bold">
                  2
                </span>
                <span>
                  Scroll down and tap <Download className="mx-0.5 inline h-3.5 w-3.5 text-white" />{" "}
                  <strong>Add to Home Screen</strong>.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e50914] text-[11px] font-bold">
                  3
                </span>
                <span>Open Heartflix from your Home Screen for 100% fullscreen app mode.</span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </PwaContext.Provider>
  );
}
