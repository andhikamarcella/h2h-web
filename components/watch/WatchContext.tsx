"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ALL_WATCH_EPISODES,
  INITIAL_WATCH_SHORTS,
  RECENTLY_ADDED_VIDEO_IDS,
  WATCH_SERIES,
  parseDurationToSeconds,
  sortEpisodesNumerically,
  type SeriesSlug,
  type WatchEpisode,
  type WatchSeries,
  type WatchShort,
} from "@/lib/watch/catalog";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";
import { CURATED_HEARTFLIX_SHELVES, getCuratedItemTitle } from "@/lib/watch/curated-shelves";
import { CARRD_EXTRA_SERIES } from "@/lib/watch/carrd-collections";
import type { CustomProfileOverride } from "@/lib/watch/profile-storage";
import type { ReactionsSnapshotResponse } from "@/lib/watch/ratings-types";

const PROGRESS_STORAGE_KEY = "h2h-watch-progress-v1";
const WATCH_HISTORY_STORAGE_KEY = "h2h-heartflix-history-v1";
const MY_LIST_STORAGE_KEY = "h2h-watch-mylist-v1";
const SETTINGS_STORAGE_KEY = "h2h-watch-settings-v1";
const LIKED_SHORTS_STORAGE_KEY = "h2h-watch-liked-shorts-v1";
const SHORT_LIKES_COUNT_CACHE_KEY = "h2h-watch-short-likes-global-v1";
const PROFILE_STORAGE_KEY = "heartflix_active_profile_v1";
const CUSTOM_PROFILES_STORAGE_KEY = "heartflix_custom_profiles_v1";
const REACTIONS_STORAGE_KEY = "h2h-watch-reactions-v1";
const MY_REACTIONS_STORAGE_KEY = "h2h-watch-my-reactions-v1";
const VOTER_ID_STORAGE_KEY = "h2h_heartflix_voter_v1";
const SAVED_MOMENTS_STORAGE_KEY = "h2h-watch-moments-v1";

function ensureClientVoterId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(VOTER_ID_STORAGE_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? `s2u_${crypto.randomUUID().replace(/-/g, "").slice(0, 24)}`
        : `s2u_${new Date().getTime().toString(36)}_${Math.floor(Math.random() * 1e9).toString(36)}`;
    window.localStorage.setItem(VOTER_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `s2u_${new Date().getTime().toString(36)}`;
  }
}

export interface SavedMoment {
  id: string;
  videoId: string;
  title: string;
  seconds: number;
  note?: string;
  createdAt: number;
}

export type ReactionKind = "heart" | "laugh" | "fire";

export interface VideoReactions {
  heart: number;
  laugh: number;
  fire: number;
}

export interface MiniPlayerState {
  videoId: string;
  title: string;
  startSeconds: number;
}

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

export type SubtitleStyleMode = "shadow" | "box" | "outline" | "h2h-special";

export interface WatchSettings {
  autoplayNext: boolean;
  hoverPreview: boolean;
  heroPreview: boolean;
  captionLang: string;
  captionDefaultV2?: boolean;
  preferredQuality: string;
  /** "auto" enables Eco Mode automatically on old/low-RAM laptops (<=4 cores or <=4GB RAM) */
  ecoMode: "auto" | "on" | "off";
  subtitleSize: "small" | "medium" | "large";
  subtitleStyle: SubtitleStyleMode;
  showVideoLogo: boolean;
  showMatchScores: boolean;
  doubleTapSeek: boolean;
  gridDensity: "comfortable" | "compact";
  defaultSpeed: number;
  skipSeconds: 10 | 15;
  skipIntro: boolean;
}

export interface HardwareProfile {
  cores: number;
  memoryGb: number | null;
  isLowSpec: boolean;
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
  shorts: WatchShort[];
  recentlyAddedIds: string[];
  catalogSyncedAt: string | null;
  refreshCatalog: (force?: boolean) => Promise<void>;
  likedShorts: string[];
  isShortLiked: (videoId: string) => boolean;
  toggleShortLike: (videoId: string) => void;
  shortLikeCounts: Record<string, number>;
  getShortLikes: (videoId: string) => number;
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
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
  effectiveEcoMode: boolean;
  hardwareProfile: HardwareProfile;
  clearWatchHistory: () => void;
  clearMyList: () => void;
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
  showProfilePicker: boolean;
  setShowProfilePicker: (open: boolean) => void;
  activeProfileId: string;
  profileSelected: boolean;
  selectProfile: (id: string) => void;
  customProfiles: Record<string, CustomProfileOverride>;
  updateCustomProfile: (
    profileId: string,
    override: { name?: string | null; avatarDataUrl?: string | null },
  ) => void;
  getProfileDisplay: (profileId: string) => {
    id: string;
    name: string;
    avatarUrl: string | null;
    isGuest: boolean;
    isCustomAvatar: boolean;
  };
  miniPlayer: MiniPlayerState | null;
  openMiniPlayer: (state: MiniPlayerState) => void;
  closeMiniPlayer: () => void;
  reactionsByVideo: Record<string, VideoReactions>;
  myReactionsByVideo: Record<string, ReactionKind[]>;
  hasReacted: (videoId: string, kind: ReactionKind) => boolean;
  addReaction: (videoId: string, kind: ReactionKind) => void;
  savedMoments: SavedMoment[];
  addSavedMoment: (input: { videoId: string; title: string; seconds: number; note?: string }) => void;
  updateSavedMomentNote: (id: string, note: string) => void;
  removeSavedMoment: (id: string) => void;
  exportBackupJson: () => string;
  importBackupJson: (raw: string) => { ok: boolean; message: string };
  hydrated: boolean;
}

const DEFAULT_SETTINGS: WatchSettings = {
  autoplayNext: true,
  hoverPreview: true,
  heroPreview: true,
  captionLang: "auto",
  captionDefaultV2: true,
  preferredQuality: "auto",
  ecoMode: "auto",
  subtitleSize: "medium",
  subtitleStyle: "shadow",
  showVideoLogo: true,
  showMatchScores: true,
  doubleTapSeek: true,
  gridDensity: "comfortable",
  defaultSpeed: 1,
  skipSeconds: 10,
  skipIntro: false,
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

const CATALOG_CACHE_KEY = "h2h-watch-catalog-cache-v1";
const CATALOG_CACHE_TTL_MS = 10 * 60 * 1000;

let memoryCatalogCache: {
  ts: number;
  data: {
    fetchedAt?: string;
    episodesById?: Record<string, Partial<WatchEpisode>>;
    newEpisodes?: WatchEpisode[];
    recentlyAddedIds?: string[];
    shorts?: WatchShort[];
  };
} | null = null;

export function WatchProvider({ children }: { children: React.ReactNode }) {
  const [series, setSeries] = useState<WatchSeries[]>(WATCH_SERIES);
  const [shorts, setShorts] = useState<WatchShort[]>(INITIAL_WATCH_SHORTS);
  const [recentlyAddedIds, setRecentlyAddedIds] = useState<string[]>(
    RECENTLY_ADDED_VIDEO_IDS,
  );
  const [catalogSyncedAt, setCatalogSyncedAt] = useState<string | null>(null);
  const [likedShorts, setLikedShorts] = useState<string[]>([]);
  const [shortLikeCounts, setShortLikeCounts] = useState<Record<string, number>>({});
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hardwareProfile, setHardwareProfile] = useState<HardwareProfile>({
    cores: 8,
    memoryGb: null,
    isLowSpec: false,
  });
  const [showProfilePicker, setShowProfilePicker] = useState(false);
  const [activeProfileId, setActiveProfileId] = useState<string>("s2u");
  const [profileSelected, setProfileSelected] = useState<boolean>(false);
  const [customProfiles, setCustomProfiles] = useState<
    Record<string, CustomProfileOverride>
  >({});
  const [miniPlayer, setMiniPlayer] = useState<MiniPlayerState | null>(null);
  const [reactionsByVideo, setReactionsByVideo] = useState<Record<string, VideoReactions>>({});
  const [myReactionsByVideo, setMyReactionsByVideo] = useState<Record<string, ReactionKind[]>>({});
  const myReactionsRef = useRef<Record<string, ReactionKind[]>>({});
  const likedShortsRef = useRef<string[]>([]);
  const voterIdRef = useRef<string>("");
  const [savedMoments, setSavedMoments] = useState<SavedMoment[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const selectProfile = useCallback((id: string) => {
    setActiveProfileId(id);
    setProfileSelected(true);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, id);
      } catch {
        // Ignore storage write errors.
      }
    }
  }, []);

  const updateCustomProfile = useCallback(
    (
      profileId: string,
      override: { name?: string | null; avatarDataUrl?: string | null },
    ) => {
      setCustomProfiles((prev) => {
        const current = prev[profileId] ?? {};
        const nextEntry: CustomProfileOverride = { ...current };
        if (override.name !== undefined) {
          const cleaned = override.name?.trim();
          if (cleaned) nextEntry.name = cleaned;
          else delete nextEntry.name;
        }
        if (override.avatarDataUrl !== undefined) {
          if (override.avatarDataUrl) nextEntry.avatarDataUrl = override.avatarDataUrl;
          else delete nextEntry.avatarDataUrl;
        }
        const next = { ...prev };
        if (!nextEntry.name && !nextEntry.avatarDataUrl) {
          delete next[profileId];
        } else {
          next[profileId] = nextEntry;
        }
        safeWriteJson(CUSTOM_PROFILES_STORAGE_KEY, next);
        return next;
      });
    },
    [],
  );

  const getProfileDisplay = useCallback(
    (profileId: string) => {
      const member = WATCH_CAST_MEMBERS.find((m) => m.id === profileId);
      const custom = customProfiles[profileId];
      const defaultName = member ? member.name : "Guest";
      const defaultAvatar = member ? member.fandomPortraitUrl ?? null : null;
      return {
        id: profileId,
        name: custom?.name || defaultName,
        avatarUrl: custom?.avatarDataUrl || defaultAvatar,
        isGuest: !member && !custom?.avatarDataUrl,
        isCustomAvatar: Boolean(custom?.avatarDataUrl),
      };
    },
    [customProfiles],
  );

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
      const savedLikedShorts = safeReadJson<string[]>(
        LIKED_SHORTS_STORAGE_KEY,
        [],
      );
      const savedSettings = safeReadJson<Partial<WatchSettings>>(
        SETTINGS_STORAGE_KEY,
        {},
      );
      const cores =
        typeof navigator !== "undefined" && typeof navigator.hardwareConcurrency === "number"
          ? navigator.hardwareConcurrency
          : 8;
      const mem =
        typeof navigator !== "undefined" &&
        typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === "number"
          ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null
          : null;
      const isLowSpec = cores <= 4 || (mem !== null && mem <= 4);
      setHardwareProfile({ cores, memoryGb: mem, isLowSpec });
      const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY);
      if (savedProfile && savedProfile !== "null") {
        setActiveProfileId(savedProfile);
        setProfileSelected(true);
      }
      const savedCustomProfiles = safeReadJson<
        Record<string, CustomProfileOverride>
      >(CUSTOM_PROFILES_STORAGE_KEY, {});
      if (savedCustomProfiles && typeof savedCustomProfiles === "object") {
        setCustomProfiles(savedCustomProfiles);
      }
      const savedReactions = safeReadJson<Record<string, VideoReactions>>(
        REACTIONS_STORAGE_KEY,
        {},
      );
      if (savedReactions && typeof savedReactions === "object") {
        setReactionsByVideo(savedReactions);
      }
      const savedMyReactions = safeReadJson<Record<string, ReactionKind[]>>(
        MY_REACTIONS_STORAGE_KEY,
        {},
      );
      if (savedMyReactions && typeof savedMyReactions === "object") {
        setMyReactionsByVideo(savedMyReactions);
        myReactionsRef.current = savedMyReactions;
      }
      const savedShortCounts = safeReadJson<Record<string, number>>(
        SHORT_LIKES_COUNT_CACHE_KEY,
        {},
      );
      if (savedShortCounts && typeof savedShortCounts === "object") {
        setShortLikeCounts(savedShortCounts);
      }
      const vid = ensureClientVoterId();
      voterIdRef.current = vid;
      void fetch(`/api/watch/reactions?voterId=${encodeURIComponent(vid)}`, {
        cache: "no-store",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: ReactionsSnapshotResponse | null) => {
          if (!data) return;
          if (data.reactions && typeof data.reactions === "object") {
            setReactionsByVideo((prev) => {
              const merged = { ...prev, ...data.reactions };
              safeWriteJson(REACTIONS_STORAGE_KEY, merged);
              return merged;
            });
          }
          if (data.myReactions && typeof data.myReactions === "object") {
            setMyReactionsByVideo((prev) => {
              const merged = { ...prev, ...data.myReactions };
              myReactionsRef.current = merged;
              safeWriteJson(MY_REACTIONS_STORAGE_KEY, merged);
              return merged;
            });
          }
          if (data.shortLikes && typeof data.shortLikes === "object") {
            setShortLikeCounts((prev) => {
              const merged = { ...prev, ...data.shortLikes };
              safeWriteJson(SHORT_LIKES_COUNT_CACHE_KEY, merged);
              return merged;
            });
          }
          if (Array.isArray(data.myShortLikes) && data.myShortLikes.length > 0) {
            setLikedShorts((prev) => {
              const merged = Array.from(new Set([...prev, ...data.myShortLikes]));
              likedShortsRef.current = merged;
              safeWriteJson(LIKED_SHORTS_STORAGE_KEY, merged);
              return merged;
            });
          }
        })
        .catch(() => {
          // Keep cached local counts when offline
        });
      const savedMomentsRaw = safeReadJson<SavedMoment[]>(
        SAVED_MOMENTS_STORAGE_KEY,
        [],
      );
      if (Array.isArray(savedMomentsRaw)) {
        setSavedMoments(
          savedMomentsRaw.filter(
            (m) => m && typeof m.id === "string" && typeof m.videoId === "string",
          ),
        );
      }
      if (Array.isArray(savedLikedShorts)) {
        const cleanShorts = savedLikedShorts.filter((id) => typeof id === "string");
        setLikedShorts(cleanShorts);
        likedShortsRef.current = cleanShorts;
      }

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

      const upgradedCaptionLang =
        savedSettings.captionDefaultV2 !== true &&
        (!savedSettings.captionLang || savedSettings.captionLang === "off")
          ? "auto"
          : typeof savedSettings.captionLang === "string"
            ? savedSettings.captionLang
            : DEFAULT_SETTINGS.captionLang;

      const hydratedSettings: WatchSettings = {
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
        captionLang: upgradedCaptionLang,
        captionDefaultV2: true,
        preferredQuality:
          typeof savedSettings.preferredQuality === "string"
            ? savedSettings.preferredQuality
            : DEFAULT_SETTINGS.preferredQuality,
        ecoMode:
          savedSettings.ecoMode === "on" ||
          savedSettings.ecoMode === "off" ||
          savedSettings.ecoMode === "auto"
            ? savedSettings.ecoMode
            : DEFAULT_SETTINGS.ecoMode,
        subtitleSize:
          savedSettings.subtitleSize === "small" ||
          savedSettings.subtitleSize === "medium" ||
          savedSettings.subtitleSize === "large"
            ? savedSettings.subtitleSize
            : DEFAULT_SETTINGS.subtitleSize,
        subtitleStyle:
          savedSettings.subtitleStyle === "shadow" ||
          savedSettings.subtitleStyle === "box" ||
          savedSettings.subtitleStyle === "outline" ||
          savedSettings.subtitleStyle === "h2h-special"
            ? savedSettings.subtitleStyle
            : DEFAULT_SETTINGS.subtitleStyle,
        showVideoLogo:
          typeof savedSettings.showVideoLogo === "boolean"
            ? savedSettings.showVideoLogo
            : DEFAULT_SETTINGS.showVideoLogo,
        showMatchScores:
          typeof savedSettings.showMatchScores === "boolean"
            ? savedSettings.showMatchScores
            : DEFAULT_SETTINGS.showMatchScores,
        doubleTapSeek:
          typeof savedSettings.doubleTapSeek === "boolean"
            ? savedSettings.doubleTapSeek
            : DEFAULT_SETTINGS.doubleTapSeek,
        gridDensity:
          savedSettings.gridDensity === "compact"
            ? "compact"
            : DEFAULT_SETTINGS.gridDensity,
        defaultSpeed:
          typeof savedSettings.defaultSpeed === "number" &&
          savedSettings.defaultSpeed >= 0.5 &&
          savedSettings.defaultSpeed <= 2
            ? savedSettings.defaultSpeed
            : DEFAULT_SETTINGS.defaultSpeed,
        skipSeconds:
          savedSettings.skipSeconds === 15 ? 15 : DEFAULT_SETTINGS.skipSeconds,
        skipIntro:
          typeof savedSettings.skipIntro === "boolean"
            ? savedSettings.skipIntro
            : DEFAULT_SETTINGS.skipIntro,
      };
      setSettings(hydratedSettings);
      if (savedSettings.captionDefaultV2 !== true) {
        safeWriteJson(SETTINGS_STORAGE_KEY, hydratedSettings);
      }
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const applyCatalogPayload = useCallback(
    (data: {
      fetchedAt?: string;
      episodesById?: Record<string, Partial<WatchEpisode>>;
      newEpisodes?: WatchEpisode[];
      recentlyAddedIds?: string[];
      shorts?: WatchShort[];
    }) => {
      const byId = data.episodesById ?? {};
      const discovered = Array.isArray(data.newEpisodes) ? data.newEpisodes : [];

      setSeries(
        WATCH_SERIES.map((s) => {
          const enrichedBase = s.episodes.map((ep) => {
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
          });

          const existingIds = new Set(enrichedBase.map((e) => e.videoId));
          const extraForSeries = discovered.filter(
            (ep) => ep.seriesSlug === s.slug && !existingIds.has(ep.videoId),
          );

          if (extraForSeries.length === 0) {
            return { ...s, episodes: enrichedBase };
          }

          const isNumbered =
            s.slug === "hearts-chase" ||
            s.slug === "two-three-h2h" ||
            s.slug === "s2cret-diary" ||
            s.slug === "crunchy-hearts";

          const merged = isNumbered
            ? sortEpisodesNumerically([...enrichedBase, ...extraForSeries], "asc")
            : [...extraForSeries, ...enrichedBase];

          const latestId =
            isNumbered
              ? merged[merged.length - 1]?.videoId
              : extraForSeries[0]?.videoId;

          return {
            ...s,
            heroVideoId: latestId ?? s.heroVideoId,
            episodes: merged,
          };
        }),
      );

      if (
        Array.isArray(data.recentlyAddedIds) &&
        data.recentlyAddedIds.length > 0
      ) {
        setRecentlyAddedIds(data.recentlyAddedIds);
      }

      if (Array.isArray(data.shorts) && data.shorts.length > 0) {
        setShorts(data.shorts);
      }

      if (data.fetchedAt) {
        setCatalogSyncedAt(data.fetchedAt);
      }
    },
    [],
  );

  const refreshCatalog = useCallback(
    async (force = false) => {
      try {
        if (!force) {
          if (
            memoryCatalogCache &&
            Date.now() - memoryCatalogCache.ts < CATALOG_CACHE_TTL_MS
          ) {
            applyCatalogPayload(memoryCatalogCache.data);
            return;
          }
          if (typeof window !== "undefined") {
            try {
              const raw = window.sessionStorage.getItem(CATALOG_CACHE_KEY);
              if (raw) {
                const parsed = JSON.parse(raw) as typeof memoryCatalogCache;
                if (
                  parsed &&
                  typeof parsed.ts === "number" &&
                  Date.now() - parsed.ts < CATALOG_CACHE_TTL_MS &&
                  parsed.data
                ) {
                  memoryCatalogCache = parsed;
                  applyCatalogPayload(parsed.data);
                  return;
                }
              }
            } catch {
              // Ignore corrupt sessionStorage entry.
            }
          }
        }

        const res = await fetch(
          `/api/watch/catalog${force ? "?refresh=1" : ""}`,
          force ? { cache: "no-store" } : undefined,
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          fetchedAt?: string;
          episodesById?: Record<string, Partial<WatchEpisode>>;
          newEpisodes?: WatchEpisode[];
          recentlyAddedIds?: string[];
          shorts?: WatchShort[];
        };

        memoryCatalogCache = { ts: Date.now(), data };
        if (typeof window !== "undefined") {
          try {
            window.sessionStorage.setItem(
              CATALOG_CACHE_KEY,
              JSON.stringify(memoryCatalogCache),
            );
          } catch {
            // Ignore sessionStorage quota limits.
          }
        }

        applyCatalogPayload(data);
      } catch {
        // Static manifest remains active on offline/error.
      }
    },
    [applyCatalogPayload],
  );

  // Block right-click / long-press image saving, drag-saving, and Ctrl/Cmd+S across all devices
  useEffect(() => {
    const onContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA"
      ) {
        return;
      }
      if (
        target.tagName === "IMG" ||
        target.closest(".heartflix-shell")
      ) {
        e.preventDefault();
      }
    };

    const onDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "IMG" ||
        target?.closest(".heartflix-shell")
      ) {
        e.preventDefault();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        return;
      }
      const active = document.activeElement as HTMLElement | null;
      const isTyping =
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.tagName === "SELECT" ||
          active.isContentEditable);
      if (!isTyping && e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    document.addEventListener("contextmenu", onContextMenu, { capture: true });
    document.addEventListener("dragstart", onDragStart, { capture: true });
    document.addEventListener("keydown", onKeyDown, { capture: true });
    return () => {
      document.removeEventListener("contextmenu", onContextMenu, {
        capture: true,
      });
      document.removeEventListener("dragstart", onDragStart, { capture: true });
      document.removeEventListener("keydown", onKeyDown, { capture: true });
    };
  }, []);

  // Merge live YouTube RSS / Shorts / Data API v3 catalog on mount.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshCatalog(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshCatalog]);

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

  const effectiveEcoMode =
    settings.ecoMode === "on" ||
    (settings.ecoMode === "auto" && hardwareProfile.isLowSpec);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.hfEco = effectiveEcoMode ? "1" : "0";
  }, [effectiveEcoMode]);

  const clearWatchHistory = useCallback(() => {
    setWatchHistory([]);
    setContinueWatching([]);
    safeWriteJson(WATCH_HISTORY_STORAGE_KEY, []);
    safeWriteJson(PROGRESS_STORAGE_KEY, []);
  }, []);

  const clearMyList = useCallback(() => {
    setMyList([]);
    safeWriteJson(MY_LIST_STORAGE_KEY, []);
  }, []);

  const episodeMap = useMemo(() => {
    const map = new Map<string, WatchEpisode>();
    for (const ep of episodes) {
      map.set(ep.videoId, ep);
    }
    for (const shelf of CURATED_HEARTFLIX_SHELVES) {
      for (const item of shelf.items) {
        if (!item.youtubeId || map.has(item.youtubeId)) continue;
        map.set(item.youtubeId, {
          videoId: item.youtubeId,
          title: getCuratedItemTitle(item, true),
          seriesSlug: "stages-specials",
          seriesTitle: shelf.title.id,
          duration: item.duration || "0:00",
          durationSeconds:
            parseDurationToSeconds(item.duration || "") ||
            (item.durationMinutes ?? 0) * 60,
          thumbnail: `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
          thumbnailFallback: `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
          youtubeUrl: `https://www.youtube.com/watch?v=${item.youtubeId}`,
          description: item.channel || shelf.subtitle.id,
          members: item.featuredMembers.filter((m) => m !== "all"),
        });
      }
    }
    for (const col of CARRD_EXTRA_SERIES) {
      for (const ep of col.episodes) {
        if (!ep.youtubeId || map.has(ep.youtubeId)) continue;
        map.set(ep.youtubeId, {
          videoId: ep.youtubeId,
          title: ep.title,
          seriesSlug: "stages-specials",
          seriesTitle: col.title,
          duration: ep.duration || "0:00",
          durationSeconds: parseDurationToSeconds(ep.duration || ""),
          thumbnail: ep.thumbnail || `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`,
          thumbnailFallback: ep.thumbnail || `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg`,
          youtubeUrl: `https://www.youtube.com/watch?v=${ep.youtubeId}`,
          description: col.description,
        });
      }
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

  const isShortLiked = useCallback(
    (videoId: string) => likedShorts.includes(videoId),
    [likedShorts],
  );

  const getShortLikes = useCallback(
    (videoId: string) => shortLikeCounts[videoId] ?? 0,
    [shortLikeCounts],
  );

  const toggleShortLike = useCallback((videoId: string) => {
    const alreadyLiked = likedShortsRef.current.includes(videoId);
    const nextLiked = alreadyLiked
      ? likedShortsRef.current.filter((id) => id !== videoId)
      : [videoId, ...likedShortsRef.current];
    likedShortsRef.current = nextLiked;
    setLikedShorts(nextLiked);
    safeWriteJson(LIKED_SHORTS_STORAGE_KEY, nextLiked);

    setShortLikeCounts((prev) => {
      const cur = prev[videoId] ?? 0;
      const nextCount = alreadyLiked ? Math.max(0, cur - 1) : cur + 1;
      const next = { ...prev, [videoId]: nextCount };
      safeWriteJson(SHORT_LIKES_COUNT_CACHE_KEY, next);
      return next;
    });

    const vid = voterIdRef.current || ensureClientVoterId();
    voterIdRef.current = vid;
    void fetch("/api/watch/reactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "short-like", videoId, voterId: vid }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { likes?: number } | null) => {
        if (!data || typeof data.likes !== "number") return;
        setShortLikeCounts((prev) => {
          const next = { ...prev, [videoId]: data.likes! };
          safeWriteJson(SHORT_LIKES_COUNT_CACHE_KEY, next);
          return next;
        });
      })
      .catch(() => {});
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

  const openMiniPlayer = useCallback((state: MiniPlayerState) => {
    setMiniPlayer(state);
  }, []);

  const closeMiniPlayer = useCallback(() => {
    setMiniPlayer(null);
  }, []);

  const hasReacted = useCallback(
    (videoId: string, kind: ReactionKind) =>
      (myReactionsByVideo[videoId] ?? []).includes(kind),
    [myReactionsByVideo],
  );

  const addReaction = useCallback((videoId: string, kind: ReactionKind) => {
    const existingList = myReactionsRef.current[videoId] ?? [];
    const alreadyActive = existingList.includes(kind);
    const nextKinds = alreadyActive
      ? existingList.filter((k) => k !== kind)
      : [...existingList, kind];

    const nextMyMap = { ...myReactionsRef.current };
    if (nextKinds.length > 0) nextMyMap[videoId] = nextKinds;
    else delete nextMyMap[videoId];
    myReactionsRef.current = nextMyMap;
    setMyReactionsByVideo(nextMyMap);
    safeWriteJson(MY_REACTIONS_STORAGE_KEY, nextMyMap);

    setReactionsByVideo((prev) => {
      const cur = prev[videoId] ?? { heart: 0, laugh: 0, fire: 0 };
      const nextCount = alreadyActive
        ? Math.max(0, (cur[kind] ?? 0) - 1)
        : (cur[kind] ?? 0) + 1;
      const next = {
        ...prev,
        [videoId]: {
          ...cur,
          [kind]: nextCount,
        },
      };
      safeWriteJson(REACTIONS_STORAGE_KEY, next);
      return next;
    });

    const vid = voterIdRef.current || ensureClientVoterId();
    voterIdRef.current = vid;
    void fetch("/api/watch/reactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "reaction", videoId, kind, voterId: vid }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { counts?: VideoReactions; activeKinds?: ReactionKind[] } | null) => {
        if (!data) return;
        if (data.counts) {
          setReactionsByVideo((prev) => {
            const next = { ...prev, [videoId]: data.counts! };
            safeWriteJson(REACTIONS_STORAGE_KEY, next);
            return next;
          });
        }
        if (Array.isArray(data.activeKinds)) {
          const syncedMap = { ...myReactionsRef.current };
          if (data.activeKinds.length > 0) syncedMap[videoId] = data.activeKinds;
          else delete syncedMap[videoId];
          myReactionsRef.current = syncedMap;
          setMyReactionsByVideo(syncedMap);
          safeWriteJson(MY_REACTIONS_STORAGE_KEY, syncedMap);
        }
      })
      .catch(() => {});
  }, []);

  const addSavedMoment = useCallback(
    (input: { videoId: string; title: string; seconds: number; note?: string }) => {
      const safeSec = Math.max(0, Math.floor(input.seconds));
      const entry: SavedMoment = {
        id: `${input.videoId}-${safeSec}-${Date.now()}`,
        videoId: input.videoId,
        title: input.title,
        seconds: safeSec,
        note: input.note?.trim() || undefined,
        createdAt: Date.now(),
      };
      setSavedMoments((prev) => {
        const next = [entry, ...prev].slice(0, 60);
        safeWriteJson(SAVED_MOMENTS_STORAGE_KEY, next);
        return next;
      });
    },
    [],
  );

  const updateSavedMomentNote = useCallback((id: string, note: string) => {
    setSavedMoments((prev) => {
      const next = prev.map((m) =>
        m.id === id ? { ...m, note: note.trim() || undefined } : m,
      );
      safeWriteJson(SAVED_MOMENTS_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const removeSavedMoment = useCallback((id: string) => {
    setSavedMoments((prev) => {
      const next = prev.filter((m) => m.id !== id);
      safeWriteJson(SAVED_MOMENTS_STORAGE_KEY, next);
      return next;
    });
  }, []);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        activeProfileId,
        customProfiles,
        settings,
        myList,
        continueWatching,
        watchHistory,
        likedShorts,
        reactionsByVideo,
        savedMoments,
      },
      null,
      2,
    );
  }, [
    activeProfileId,
    customProfiles,
    settings,
    myList,
    continueWatching,
    watchHistory,
    likedShorts,
    reactionsByVideo,
    savedMoments,
  ]);

  const importBackupJson = useCallback((raw: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(raw) as Partial<{
        activeProfileId: string;
        customProfiles: Record<string, CustomProfileOverride>;
        settings: WatchSettings;
        myList: MyListEntry[];
        continueWatching: ContinueWatchingEntry[];
        watchHistory: WatchHistoryEntry[];
        likedShorts: string[];
        reactionsByVideo: Record<string, VideoReactions>;
        savedMoments: SavedMoment[];
      }>;
      if (!parsed || typeof parsed !== "object") {
        return { ok: false, message: "Invalid backup JSON format." };
      }
      if (typeof parsed.activeProfileId === "string") {
        setActiveProfileId(parsed.activeProfileId);
        setProfileSelected(true);
        window.localStorage.setItem(PROFILE_STORAGE_KEY, parsed.activeProfileId);
      }
      if (parsed.customProfiles && typeof parsed.customProfiles === "object") {
        setCustomProfiles(parsed.customProfiles);
        safeWriteJson(CUSTOM_PROFILES_STORAGE_KEY, parsed.customProfiles);
      }
      if (parsed.settings && typeof parsed.settings === "object") {
        setSettings((prev) => {
          const next = { ...prev, ...parsed.settings };
          safeWriteJson(SETTINGS_STORAGE_KEY, next);
          return next;
        });
      }
      if (Array.isArray(parsed.myList)) {
        setMyList(parsed.myList);
        safeWriteJson(MY_LIST_STORAGE_KEY, parsed.myList);
      }
      if (Array.isArray(parsed.continueWatching)) {
        setContinueWatching(parsed.continueWatching);
        safeWriteJson(PROGRESS_STORAGE_KEY, parsed.continueWatching);
      }
      if (Array.isArray(parsed.watchHistory)) {
        setWatchHistory(parsed.watchHistory);
        safeWriteJson(WATCH_HISTORY_STORAGE_KEY, parsed.watchHistory);
      }
      if (Array.isArray(parsed.likedShorts)) {
        setLikedShorts(parsed.likedShorts);
        safeWriteJson(LIKED_SHORTS_STORAGE_KEY, parsed.likedShorts);
      }
      if (parsed.reactionsByVideo && typeof parsed.reactionsByVideo === "object") {
        setReactionsByVideo(parsed.reactionsByVideo);
        safeWriteJson(REACTIONS_STORAGE_KEY, parsed.reactionsByVideo);
      }
      if (Array.isArray(parsed.savedMoments)) {
        setSavedMoments(parsed.savedMoments);
        safeWriteJson(SAVED_MOMENTS_STORAGE_KEY, parsed.savedMoments);
      }
      return { ok: true, message: "Backup restored!" };
    } catch {
      return { ok: false, message: "Could not parse backup JSON." };
    }
  }, []);

  const value = useMemo<WatchContextValue>(
    () => ({
      series,
      episodes,
      shorts,
      recentlyAddedIds,
      catalogSyncedAt,
      refreshCatalog,
      likedShorts,
      isShortLiked,
      toggleShortLike,
      shortLikeCounts,
      getShortLikes,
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
      settingsOpen,
      setSettingsOpen,
      effectiveEcoMode,
      hardwareProfile,
      clearWatchHistory,
      clearMyList,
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
      showProfilePicker,
      setShowProfilePicker,
      activeProfileId,
      profileSelected,
      selectProfile,
      customProfiles,
      updateCustomProfile,
      getProfileDisplay,
      miniPlayer,
      openMiniPlayer,
      closeMiniPlayer,
      reactionsByVideo,
      myReactionsByVideo,
      hasReacted,
      addReaction,
      savedMoments,
      addSavedMoment,
      updateSavedMomentNote,
      removeSavedMoment,
      exportBackupJson,
      importBackupJson,
      hydrated,
    }),
    [
      series,
      episodes,
      shorts,
      recentlyAddedIds,
      catalogSyncedAt,
      refreshCatalog,
      likedShorts,
      isShortLiked,
      toggleShortLike,
      shortLikeCounts,
      getShortLikes,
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
      settingsOpen,
      effectiveEcoMode,
      hardwareProfile,
      clearWatchHistory,
      clearMyList,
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
      showProfilePicker,
      activeProfileId,
      profileSelected,
      selectProfile,
      customProfiles,
      updateCustomProfile,
      getProfileDisplay,
      miniPlayer,
      openMiniPlayer,
      closeMiniPlayer,
      reactionsByVideo,
      myReactionsByVideo,
      hasReacted,
      addReaction,
      savedMoments,
      addSavedMoment,
      updateSavedMomentNote,
      removeSavedMoment,
      exportBackupJson,
      importBackupJson,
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
