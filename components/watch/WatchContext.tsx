"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ALL_WATCH_EPISODES,
  WATCH_SERIES,
  type SeriesSlug,
  type WatchEpisode,
  type WatchSeries,
} from "@/lib/watch/catalog";

const PROGRESS_STORAGE_KEY = "h2h-watch-progress-v1";
const MY_LIST_STORAGE_KEY = "h2h-watch-mylist-v1";
const SETTINGS_STORAGE_KEY = "h2h-watch-settings-v1";

export interface ContinueWatchingEntry {
  videoId: string;
  currentTime: number;
  durationSeconds: number;
  updatedAt: number;
}

export interface MyListEntry {
  type: "series" | "episode";
  id: string;
  addedAt: number;
}

export interface WatchSettings {
  autoplayNext: boolean;
  hoverPreview: boolean;
  heroPreview: boolean;
}

export interface InfoModalState {
  seriesSlug: SeriesSlug;
  episodeVideoId?: string;
}

interface WatchContextValue {
  series: WatchSeries[];
  episodes: WatchEpisode[];
  getSeries: (slug: string) => WatchSeries | undefined;
  getEpisode: (videoId: string) => WatchEpisode | undefined;
  getAdjacent: (videoId: string) => {
    prev: WatchEpisode | null;
    next: WatchEpisode | null;
    series: WatchSeries | null;
  };
  continueWatching: ContinueWatchingEntry[];
  getProgressForVideo: (videoId: string) => ContinueWatchingEntry | undefined;
  updateProgress: (
    videoId: string,
    currentTime: number,
    durationSeconds: number,
  ) => void;
  removeFromContinueWatching: (videoId: string) => void;
  myList: MyListEntry[];
  isInMyList: (type: "series" | "episode", id: string) => boolean;
  toggleMyList: (type: "series" | "episode", id: string) => void;
  settings: WatchSettings;
  updateSettings: (partial: Partial<WatchSettings>) => void;
  activePreviewId: string | null;
  setActivePreviewId: (id: string | null) => void;
  infoModal: InfoModalState | null;
  openInfoModal: (seriesSlug: SeriesSlug, episodeVideoId?: string) => void;
  closeInfoModal: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  hydrated: boolean;
}

const DEFAULT_SETTINGS: WatchSettings = {
  autoplayNext: true,
  hoverPreview: true,
  heroPreview: true,
};

const WatchContext = createContext<WatchContextValue | null>(null);

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota or storage restriction errors silently.
  }
}

export function WatchProvider({ children }: { children: React.ReactNode }) {
  const [series, setSeries] = useState<WatchSeries[]>(WATCH_SERIES);
  const [continueWatching, setContinueWatching] = useState<
    ContinueWatchingEntry[]
  >([]);
  const [myList, setMyList] = useState<MyListEntry[]>([]);
  const [settings, setSettings] = useState<WatchSettings>(DEFAULT_SETTINGS);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalState | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate persisted watch state after mount to keep SSR and client aligned.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedProgress = safeReadJson<ContinueWatchingEntry[]>(
        PROGRESS_STORAGE_KEY,
        [],
      );
      const savedMyList = safeReadJson<MyListEntry[]>(MY_LIST_STORAGE_KEY, []);
      const savedSettings = safeReadJson<Partial<WatchSettings>>(
        SETTINGS_STORAGE_KEY,
        {},
      );

      setContinueWatching(
        Array.isArray(savedProgress)
          ? savedProgress
              .filter(
                (item) =>
                  item &&
                  typeof item.videoId === "string" &&
                  typeof item.currentTime === "number" &&
                  item.currentTime >= 0,
              )
              .sort((a, b) => b.updatedAt - a.updatedAt)
          : [],
      );

      setMyList(
        Array.isArray(savedMyList)
          ? savedMyList.filter(
              (item) =>
                item &&
                (item.type === "series" || item.type === "episode") &&
                typeof item.id === "string",
            )
          : [],
      );

      setSettings({
        autoplayNext:
          typeof savedSettings.autoplayNext === "boolean"
            ? savedSettings.autoplayNext
            : DEFAULT_SETTINGS.autoplayNext,
        hoverPreview:
          typeof savedSettings.hoverPreview === "boolean"
            ? savedSettings.hoverPreview
            : DEFAULT_SETTINGS.hoverPreview,
        heroPreview:
          typeof savedSettings.heroPreview === "boolean"
            ? savedSettings.heroPreview
            : DEFAULT_SETTINGS.heroPreview,
      });
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Optionally enrich catalog with live YouTube RSS / Data API v3 metadata.
  useEffect(() => {
    let cancelled = false;
    async function loadCatalog() {
      try {
        const res = await fetch("/api/watch/catalog");
        if (!res.ok) return;
        const data = (await res.json()) as { series?: WatchSeries[] };
        if (!cancelled && Array.isArray(data.series) && data.series.length > 0) {
          setSeries(data.series);
        }
      } catch {
        // Static verified catalog remains active on network failure.
      }
    }
    void loadCatalog();
    return () => {
      cancelled = true;
    };
  }, []);

  const episodes = useMemo(() => {
    if (series === WATCH_SERIES) return ALL_WATCH_EPISODES;
    return series.flatMap((s) => s.episodes);
  }, [series]);

  const seriesMap = useMemo(() => {
    const map = new Map<string, WatchSeries>();
    for (const s of series) {
      map.set(s.slug, s);
    }
    return map;
  }, [series]);

  const episodeMap = useMemo(() => {
    const map = new Map<string, WatchEpisode>();
    for (const ep of episodes) {
      map.set(ep.videoId, ep);
    }
    return map;
  }, [episodes]);

  const getSeries = useCallback(
    (slug: string) => seriesMap.get(slug),
    [seriesMap],
  );

  const getEpisode = useCallback(
    (videoId: string) => episodeMap.get(videoId),
    [episodeMap],
  );

  const getAdjacent = useCallback(
    (videoId: string) => {
      const ep = episodeMap.get(videoId);
      if (!ep) return { prev: null, next: null, series: null };
      const parentSeries = seriesMap.get(ep.seriesSlug) ?? null;
      if (!parentSeries) return { prev: null, next: null, series: null };
      const idx = parentSeries.episodes.findIndex((e) => e.videoId === videoId);
      return {
        prev: idx > 0 ? parentSeries.episodes[idx - 1] : null,
        next:
          idx >= 0 && idx < parentSeries.episodes.length - 1
            ? parentSeries.episodes[idx + 1]
            : null,
        series: parentSeries,
      };
    },
    [episodeMap, seriesMap],
  );

  const getProgressForVideo = useCallback(
    (videoId: string) => continueWatching.find((c) => c.videoId === videoId),
    [continueWatching],
  );

  const updateProgress = useCallback(
    (videoId: string, currentTime: number, durationSeconds: number) => {
      if (!episodeMap.has(videoId)) return;
      const safeDuration =
        durationSeconds > 0
          ? durationSeconds
          : (episodeMap.get(videoId)?.durationSeconds ?? 0);

      setContinueWatching((prev) => {
        const ratio = safeDuration > 0 ? currentTime / safeDuration : 0;
        let nextList: ContinueWatchingEntry[];

        if (ratio >= 0.96 && currentTime > 15) {
          // Completed episode: clear from Continue Watching.
          nextList = prev.filter((item) => item.videoId !== videoId);
        } else if (currentTime < 3) {
          return prev;
        } else {
          const entry: ContinueWatchingEntry = {
            videoId,
            currentTime: Math.floor(currentTime),
            durationSeconds: Math.floor(safeDuration),
            updatedAt: Date.now(),
          };
          nextList = [
            entry,
            ...prev.filter((item) => item.videoId !== videoId),
          ].slice(0, 24);
        }

        safeWriteJson(PROGRESS_STORAGE_KEY, nextList);
        return nextList;
      });
    },
    [episodeMap],
  );

  const removeFromContinueWatching = useCallback((videoId: string) => {
    setContinueWatching((prev) => {
      const next = prev.filter((item) => item.videoId !== videoId);
      safeWriteJson(PROGRESS_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const isInMyList = useCallback(
    (type: "series" | "episode", id: string) =>
      myList.some((item) => item.type === type && item.id === id),
    [myList],
  );

  const toggleMyList = useCallback((type: "series" | "episode", id: string) => {
    setMyList((prev) => {
      const exists = prev.some((item) => item.type === type && item.id === id);
      const next = exists
        ? prev.filter((item) => !(item.type === type && item.id === id))
        : [{ type, id, addedAt: Date.now() }, ...prev];
      safeWriteJson(MY_LIST_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<WatchSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      safeWriteJson(SETTINGS_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const openInfoModal = useCallback(
    (seriesSlug: SeriesSlug, episodeVideoId?: string) => {
      setInfoModal({ seriesSlug, episodeVideoId });
    },
    [],
  );

  const closeInfoModal = useCallback(() => {
    setInfoModal(null);
  }, []);

  const value = useMemo<WatchContextValue>(
    () => ({
      series,
      episodes,
      getSeries,
      getEpisode,
      getAdjacent,
      continueWatching,
      getProgressForVideo,
      updateProgress,
      removeFromContinueWatching,
      myList,
      isInMyList,
      toggleMyList,
      settings,
      updateSettings,
      activePreviewId,
      setActivePreviewId,
      infoModal,
      openInfoModal,
      closeInfoModal,
      searchOpen,
      setSearchOpen,
      hydrated,
    }),
    [
      series,
      episodes,
      getSeries,
      getEpisode,
      getAdjacent,
      continueWatching,
      getProgressForVideo,
      updateProgress,
      removeFromContinueWatching,
      myList,
      isInMyList,
      toggleMyList,
      settings,
      updateSettings,
      activePreviewId,
      infoModal,
      openInfoModal,
      closeInfoModal,
      searchOpen,
      hydrated,
    ],
  );

  return (
    <WatchContext.Provider value={value}>{children}</WatchContext.Provider>
  );
}

export function useWatch() {
  const ctx = useContext(WatchContext);
  if (!ctx) {
    throw new Error("useWatch must be used inside <WatchProvider>");
  }
  return ctx;
}
