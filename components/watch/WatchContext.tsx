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
  parseDurationToSeconds,
  type SeriesSlug,
  type WatchEpisode,
  type WatchSeries,
} from "@/lib/watch/catalog";

const PROGRESS_STORAGE_KEY = "h2h-watch-progress-v1";
const WATCH_HISTORY_STORAGE_KEY = "h2h-heartflix-history-v1";
const MY_LIST_STORAGE_KEY = "h2h-watch-mylist-v1";
const SETTINGS_STORAGE_KEY = "h2h-watch-settings-v1";

export interface ContinueWatchingEntry {
  videoId: string;
  currentTime: number;
  durationSeconds: number;
  updatedAt: number;
}

export interface WatchHistoryEntry {
  videoId: string;
  completedAt: number;
  watchCount: number;
  durationSeconds: number;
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
  captionLang: string;
  preferredQuality: string;
}

export interface InfoModalState {
  seriesSlug: SeriesSlug;
  episodeVideoId?: string;
}

export interface HoverPreviewState {
  episode: WatchEpisode;
  rect: {
    top: number;
    left: number;
    width: number;
    height: number;
  };
  progress?: ContinueWatchingEntry;
  watchedAt?: number;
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
  watchHistory: WatchHistoryEntry[];
  isWatched: (videoId: string) => boolean;
  markAsWatched: (videoId: string, durationSeconds?: number) => void;
  toggleWatched: (videoId: string) => void;
  removeFromWatchHistory: (videoId: string) => void;
  myList: MyListEntry[];
  isInMyList: (type: "series" | "episode", id: string) => boolean;
  toggleMyList: (type: "series" | "episode", id: string) => void;
  settings: WatchSettings;
  updateSettings: (partial: Partial<WatchSettings>) => void;
  activePreviewId: string | null;
  setActivePreviewId: (id: string | null) => void;
  hoverPreview: HoverPreviewState | null;
  setHoverPreview: (state: HoverPreviewState | null) => void;
  mobileSheetEpisode: WatchEpisode | null;
  openMobileSheet: (episode: WatchEpisode) => void;
  closeMobileSheet: () => void;
  infoModal: InfoModalState | null;
  openInfoModal: (seriesSlug: SeriesSlug, episodeVideoId?: string) => void;
  closeInfoModal: () => void;
  activeCastMemberId: string | null;
  openCastModal: (memberIdOrName: string) => void;
  closeCastModal: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  hydrated: boolean;
}

const DEFAULT_SETTINGS: WatchSettings = {
  autoplayNext: true,
  hoverPreview: true,
  heroPreview: true,
  captionLang: "off",
  preferredQuality: "auto",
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
    // Ignore storage quota errors silently.
  }
}

export function WatchProvider({ children }: { children: React.ReactNode }) {
  const [series, setSeries] = useState<WatchSeries[]>(WATCH_SERIES);
  const [continueWatching, setContinueWatching] = useState<
    ContinueWatchingEntry[]
  >([]);
  const [watchHistory, setWatchHistory] = useState<WatchHistoryEntry[]>([]);
  const [myList, setMyList] = useState<MyListEntry[]>([]);
  const [settings, setSettings] = useState<WatchSettings>(DEFAULT_SETTINGS);
  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const [hoverPreview, setHoverPreview] = useState<HoverPreviewState | null>(
    null,
  );
  const [mobileSheetEpisode, setMobileSheetEpisode] =
    useState<WatchEpisode | null>(null);
  const [infoModal, setInfoModal] = useState<InfoModalState | null>(null);
  const [activeCastMemberId, setActiveCastMemberId] = useState<string | null>(
    null,
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedProgress = safeReadJson<ContinueWatchingEntry[]>(
        PROGRESS_STORAGE_KEY,
        [],
      );
      const savedHistory = safeReadJson<WatchHistoryEntry[]>(
        WATCH_HISTORY_STORAGE_KEY,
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
                  item.currentTime >= 1,
              )
              .sort((a, b) => b.updatedAt - a.updatedAt)
          : [],
      );

      setWatchHistory(
        Array.isArray(savedHistory)
          ? savedHistory
              .filter(
                (item) =>
                  item &&
                  typeof item.videoId === "string" &&
                  typeof item.completedAt === "number",
              )
              .sort((a, b) => b.completedAt - a.completedAt)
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
        captionLang:
          typeof savedSettings.captionLang === "string"
            ? savedSettings.captionLang
            : DEFAULT_SETTINGS.captionLang,
        preferredQuality:
          typeof savedSettings.preferredQuality === "string"
            ? savedSettings.preferredQuality
            : DEFAULT_SETTINGS.preferredQuality,
      });
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Merge live YouTube RSS / Data API v3 metadata from /api/watch/catalog.
  useEffect(() => {
    let cancelled = false;
    async function loadCatalog() {
      try {
        const res = await fetch("/api/watch/catalog");
        if (!res.ok) return;
        const data = (await res.json()) as {
          episodesById?: Record<string, Partial<WatchEpisode>>;
        };
        const byId = data.episodesById;
        if (!cancelled && byId && typeof byId === "object") {
          setSeries(
            WATCH_SERIES.map((s) => ({
              ...s,
              episodes: s.episodes.map((ep) => {
                const extra = byId[ep.videoId];
                if (!extra) return ep;
                const nextDuration = extra.duration ?? ep.duration;
                return {
                  ...ep,
                  publishedAt: extra.publishedAt ?? ep.publishedAt,
                  description: extra.description ?? ep.description,
                  duration: nextDuration,
                  durationSeconds: extra.duration
                    ? parseDurationToSeconds(nextDuration) || ep.durationSeconds
                    : ep.durationSeconds,
                };
              }),
            })),
          );
        }
      } catch {
        // Static manifest remains active on offline/error.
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

  const markAsWatched = useCallback(
    (videoId: string, durationSeconds?: number) => {
      const ep = episodeMap.get(videoId);
      if (!ep) return;
      const safeDuration =
        durationSeconds && durationSeconds > 0
          ? durationSeconds
          : ep.durationSeconds;

      setWatchHistory((prev) => {
        const existing = prev.find((item) => item.videoId === videoId);
        const entry: WatchHistoryEntry = {
          videoId,
          completedAt: Date.now(),
          watchCount: (existing?.watchCount ?? 0) + 1,
          durationSeconds: Math.floor(safeDuration),
        };
        const next = [
          entry,
          ...prev.filter((item) => item.videoId !== videoId),
        ].slice(0, 60);
        safeWriteJson(WATCH_HISTORY_STORAGE_KEY, next);
        return next;
      });
    },
    [episodeMap],
  );

  const isWatched = useCallback(
    (videoId: string) => watchHistory.some((item) => item.videoId === videoId),
    [watchHistory],
  );

  const removeFromWatchHistory = useCallback((videoId: string) => {
    setWatchHistory((prev) => {
      const next = prev.filter((item) => item.videoId !== videoId);
      safeWriteJson(WATCH_HISTORY_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const toggleWatched = useCallback(
    (videoId: string) => {
      if (isWatched(videoId)) {
        removeFromWatchHistory(videoId);
      } else {
        markAsWatched(videoId);
      }
    },
    [isWatched, removeFromWatchHistory, markAsWatched],
  );

  const updateProgress = useCallback(
    (videoId: string, currentTime: number, durationSeconds: number) => {
      if (!episodeMap.has(videoId)) return;
      const safeDuration =
        durationSeconds > 0
          ? durationSeconds
          : (episodeMap.get(videoId)?.durationSeconds ?? 0);

      const ratio = safeDuration > 0 ? currentTime / safeDuration : 0;
      const isCompleted = ratio >= 0.94 && currentTime > 12;

      if (isCompleted) {
        markAsWatched(videoId, safeDuration);
      }

      setContinueWatching((prev) => {
        let nextList: ContinueWatchingEntry[];
        if (isCompleted) {
          nextList = prev.filter((item) => item.videoId !== videoId);
        } else if (currentTime < 1) {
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
          ].slice(0, 30);
        }

        safeWriteJson(PROGRESS_STORAGE_KEY, nextList);
        return nextList;
      });
    },
    [episodeMap, markAsWatched],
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

  const openMobileSheet = useCallback((episode: WatchEpisode) => {
    setMobileSheetEpisode(episode);
  }, []);

  const closeMobileSheet = useCallback(() => {
    setMobileSheetEpisode(null);
  }, []);

  const openInfoModal = useCallback(
    (seriesSlug: SeriesSlug, episodeVideoId?: string) => {
      setHoverPreview(null);
      setInfoModal({ seriesSlug, episodeVideoId });
    },
    [],
  );

  const closeInfoModal = useCallback(() => {
    setInfoModal(null);
  }, []);

  const openCastModal = useCallback((memberIdOrName: string) => {
    setHoverPreview(null);
    setMobileSheetEpisode(null);
    setInfoModal(null);
    setActiveCastMemberId(memberIdOrName);
  }, []);

  const closeCastModal = useCallback(() => {
    setActiveCastMemberId(null);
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
      watchHistory,
      isWatched,
      markAsWatched,
      toggleWatched,
      removeFromWatchHistory,
      myList,
      isInMyList,
      toggleMyList,
      settings,
      updateSettings,
      activePreviewId,
      setActivePreviewId,
      hoverPreview,
      setHoverPreview,
      mobileSheetEpisode,
      openMobileSheet,
      closeMobileSheet,
      infoModal,
      openInfoModal,
      closeInfoModal,
      activeCastMemberId,
      openCastModal,
      closeCastModal,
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
      watchHistory,
      isWatched,
      markAsWatched,
      toggleWatched,
      removeFromWatchHistory,
      myList,
      isInMyList,
      toggleMyList,
      settings,
      updateSettings,
      activePreviewId,
      hoverPreview,
      mobileSheetEpisode,
      openMobileSheet,
      closeMobileSheet,
      infoModal,
      openInfoModal,
      closeInfoModal,
      activeCastMemberId,
      openCastModal,
      closeCastModal,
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
