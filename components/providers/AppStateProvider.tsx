"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import {
  resolveLanguageCode,
  UI_TRANSLATIONS,
  type ResolvedLang,
  type SupportedLang,
  type UIStrings,
} from "@/lib/data/i18n";

interface AppStateContextValue {
  language: SupportedLang;
  resolvedLanguage: ResolvedLang;
  t: UIStrings;
  setLanguage: (lang: SupportedLang) => void;
  favoriteMembers: string[];
  toggleFavoriteMember: (id: string) => void;
  savedAlbums: string[];
  toggleSavedAlbum: (slug: string) => void;
  favoriteGallery: string[];
  toggleFavoriteGallery: (id: string) => void;
  hydrated: boolean;
}

const STORAGE_KEY = "h2h-universe-prefs-v1";

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [language, setLanguageState] = useState<SupportedLang>("auto");
  const [browserLocale, setBrowserLocale] = useState<string>("en");
  const [favoriteMembers, setFavoriteMembers] = useState<string[]>([]);
  const [savedAlbums, setSavedAlbums] = useState<string[]>([]);
  const [favoriteGallery, setFavoriteGallery] = useState<string[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (typeof navigator !== "undefined" && navigator.language) {
        setBrowserLocale(navigator.language);
      }
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<{
            language: SupportedLang;
            favoriteMembers: string[];
            savedAlbums: string[];
            favoriteGallery: string[];
          }>;
          if (parsed.language) setLanguageState(parsed.language);
          if (Array.isArray(parsed.favoriteMembers)) setFavoriteMembers(parsed.favoriteMembers);
          if (Array.isArray(parsed.savedAlbums)) setSavedAlbums(parsed.savedAlbums);
          if (Array.isArray(parsed.favoriteGallery)) setFavoriteGallery(parsed.favoriteGallery);
        }
      } catch {
        // Ignore malformed storage
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(id);
  }, []);

  // Reset Heartflix entry intro flag when browsing outside /watch so entering Heartflix from H2H UNIVERSE plays the intro smoothly.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (pathname && !pathname.startsWith("/watch")) {
      try {
        window.sessionStorage.removeItem("heartflix_intro_played");
      } catch {
        // Ignore storage errors.
      }
    }
  }, [pathname]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ language, favoriteMembers, savedAlbums, favoriteGallery })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [language, favoriteMembers, savedAlbums, favoriteGallery, hydrated]);

  const resolvedLanguage = useMemo(
    () => resolveLanguageCode(language, browserLocale),
    [language, browserLocale]
  );

  const t = UI_TRANSLATIONS[resolvedLanguage] ?? UI_TRANSLATIONS.en;

  const setLanguage = (lang: SupportedLang) => setLanguageState(lang);

  const toggleItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string
  ) => {
    setter((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  return (
    <AppStateContext.Provider
      value={{
        language,
        resolvedLanguage,
        t,
        setLanguage,
        favoriteMembers,
        toggleFavoriteMember: (id) => toggleItem(setFavoriteMembers, id),
        savedAlbums,
        toggleSavedAlbum: (slug) => toggleItem(setSavedAlbums, slug),
        favoriteGallery,
        toggleFavoriteGallery: (id) => toggleItem(setFavoriteGallery, id),
        hydrated,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used inside AppStateProvider");
  }
  return ctx;
}
