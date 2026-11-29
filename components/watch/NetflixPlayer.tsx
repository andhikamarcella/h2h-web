"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Captions,
  Check,
  ExternalLink,
  Eye,
  Gauge,
  ListVideo,
  Lock,
  Maximize,
  Minimize,
  Pause,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  SkipBack,
  SkipForward,
  Unlock,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { WatchEpisode, WatchSeries } from "@/lib/watch/catalog";
import {
  ensureYouTubeIframeAPI,
  type YTCaptionTrack,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
import {
  enterMobileLandscapeFullscreen,
  exitMobileLandscapeFullscreen,
  isMobileViewport,
} from "@/lib/watch/mobile-fullscreen";
import { HeartflixLogo } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";
import {
  formatLastWatchedRelative,
  formatSecondsClock,
} from "./watch-helpers";

interface NetflixPlayerProps {
  episode: WatchEpisode;
  series: WatchSeries | null;
  prevEpisode: WatchEpisode | null;
  nextEpisode: WatchEpisode | null;
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const CURATED_CAPTION_LANGS: { code: string; label: string }[] = [
  { code: "en", label: "English" },
  { code: "ko", label: "Korean (한국어)" },
  { code: "id", label: "Indonesian" },
  { code: "ja", label: "Japanese (日本語)" },
  { code: "zh-Hans", label: "Chinese (简体)" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
];

const QUALITY_LABELS: Record<string, string> = {
  auto: "Auto (Adaptive)",
  highres: "2160p+ 4K",
  hd2160: "2160p 4K",
  hd1440: "1440p QHD",
  hd1080: "1080p Full HD",
  hd720: "720p HD",
  large: "480p SD",
  medium: "360p",
  small: "240p",
  tiny: "144p",
};

const FALLBACK_QUALITY_OPTIONS = [
  "auto",
  "hd1080",
  "hd720",
  "large",
  "medium",
];

export function NetflixPlayer({
  episode,
  series,
  prevEpisode,
  nextEpisode,
}: NetflixPlayerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    getProgressForVideo,
    updateProgress,
    markAsWatched,
    isWatched,
    toggleWatched,
    settings,
    updateSettings,
    isInMyList,
    toggleMyList,
    hydrated,
  } = useWatch();

  const rootRef = useRef<HTMLDivElement | null>(null);
  const playerMountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const seekBarRef = useRef<HTMLDivElement | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const autoplayWatchdogRef = useRef<number | null>(null);
  const lastSavedRef = useRef<number>(0);

  const [playerReady, setPlayerReady] = useState(false);
  const [hasStartedFrame, setHasStartedFrame] = useState(false);
  const [playerErrorCode, setPlayerErrorCode] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(episode.durationSeconds || 0);
  const [volume, setVolume] = useState(85);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayMutedNotice, setAutoplayMutedNotice] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  // Caption & Quality menus
  const [captionTracks, setCaptionTracks] = useState<YTCaptionTrack[]>([]);
  const [activeCaptionCode, setActiveCaptionCode] = useState<string>("off");
  const [captionMenuOpen, setCaptionMenuOpen] = useState(false);
  const [qualityLevels, setQualityLevels] = useState<string[]>(
    FALLBACK_QUALITY_OPTIONS,
  );
  const [activeQuality, setActiveQuality] = useState<string>("auto");
  const [settingsMenuOpen, setSettingsMenuOpen] = useState(false);

  const [nextPreviewOpen, setNextPreviewOpen] = useState(false);
  const [episodeDrawerOpen, setEpisodeDrawerOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobileCssLandscape, setMobileCssLandscape] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isDraggingSeek, setIsDraggingSeek] = useState(false);
  const [dragTime, setDragTime] = useState<number | null>(null);
  const [hoverSeekTime, setHoverSeekTime] = useState<number | null>(null);
  const [screenLocked, setScreenLocked] = useState(false);

  const savedEntry = hydrated
    ? getProgressForVideo(episode.videoId)
    : undefined;
  const alreadyWatched = hydrated && isWatched(episode.videoId);
  const backHref = series ? `/watch/series/${series.slug}` : "/watch";

  // Hydrate caption & quality preferences after mount.
  useEffect(() => {
    if (!hydrated) return;
    const t = window.setTimeout(() => {
      setActiveCaptionCode(settings.captionLang || "off");
      setActiveQuality(settings.preferredQuality || "auto");
    }, 0);
    return () => window.clearTimeout(t);
  }, [hydrated, settings.captionLang, settings.preferredQuality]);

  const scheduleAutoHide = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (
        isPlaying &&
        !isDraggingSeek &&
        !captionMenuOpen &&
        !settingsMenuOpen &&
        !episodeDrawerOpen
      ) {
        setControlsVisible(false);
      }
    }, 2800);
  }, [
    isPlaying,
    isDraggingSeek,
    captionMenuOpen,
    settingsMenuOpen,
    episodeDrawerOpen,
  ]);

  const syncCaptionAndQualityOptions = useCallback(
    (player: YTPlayerInstance) => {
      try {
        player.loadModule?.("captions");
        const rawTracks = player.getOption?.("captions", "tracklist");
        if (Array.isArray(rawTracks) && rawTracks.length > 0) {
          const parsed: YTCaptionTrack[] = rawTracks
            .filter(
              (item): item is YTCaptionTrack =>
                Boolean(item && typeof item.languageCode === "string"),
            )
            .map((item) => ({
              languageCode: item.languageCode,
              displayName:
                item.displayName || item.languageName || item.languageCode,
            }));
          setCaptionTracks(parsed);
        }

        const levels = player.getAvailableQualityLevels?.();
        if (Array.isArray(levels) && levels.length > 0) {
          const unique = Array.from(new Set(["auto", ...levels]));
          setQualityLevels(unique);
        }

        const curQual = player.getPlaybackQuality?.();
        if (curQual && settings.preferredQuality === "auto") {
          setActiveQuality("auto");
        }
      } catch {
        // Ignore option discovery timing errors before playback begins.
      }
    },
    [settings.preferredQuality],
  );

  // Mount YouTube IFrame API player cleanly with zero native YT chrome.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    const host = playerMountRef.current;
    if (!host) return;

    const mountNode = document.createElement("div");
    mountNode.className = "h-full w-full";
    host.replaceChildren(mountNode);

    const urlTime = Number(searchParams.get("t") ?? "0");
    const saved = getProgressForVideo(episode.videoId);
    const maxCap =
      saved && saved.durationSeconds > 0
        ? saved.durationSeconds * 0.94
        : Number.POSITIVE_INFINITY;
    const startAt =
      urlTime > 0
        ? urlTime
        : saved && saved.currentTime > 3 && saved.currentTime < maxCap
          ? saved.currentTime
          : 0;

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const origin =
          typeof window !== "undefined" ? window.location.origin : "";

        const player = new YT.Player(mountNode, {
          videoId: episode.videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            controls: 0,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            enablejsapi: 1,
            origin,
            start: startAt > 0 ? Math.floor(startAt) : 0,
          },
          events: {
            onReady: (evt) => {
              if (cancelled) {
                evt.target.destroy();
                return;
              }
              playerRef.current = evt.target;
              setPlayerReady(true);
              setPlayerErrorCode(null);
              const ytDuration = evt.target.getDuration();
              if (ytDuration > 0) setDuration(ytDuration);
              setVolume(evt.target.getVolume() || 85);
              setIsMuted(evt.target.isMuted());
              syncCaptionAndQualityOptions(evt.target);

              if (settings.preferredQuality && settings.preferredQuality !== "auto") {
                try {
                  evt.target.setPlaybackQuality?.(settings.preferredQuality);
                  evt.target.setPlaybackQualityRange?.(
                    settings.preferredQuality,
                    settings.preferredQuality,
                  );
                } catch {
                  // Ignore quality hint error.
                }
              }

              try {
                evt.target.playVideo();
              } catch {
                // Handled by watchdog.
              }

              if (autoplayWatchdogRef.current !== null) {
                window.clearTimeout(autoplayWatchdogRef.current);
              }
              autoplayWatchdogRef.current = window.setTimeout(() => {
                if (cancelled) return;
                try {
                  const st = evt.target.getPlayerState();
                  if (st === -1 || st === 5) {
                    evt.target.mute();
                    evt.target.playVideo();
                    setIsMuted(true);
                    setAutoplayMutedNotice(true);
                  }
                } catch {
                  // Ignore state read timing errors.
                }
              }, 1200);
            },
            onAutoplayBlocked: (evt) => {
              if (cancelled) return;
              try {
                evt.target.mute();
                evt.target.playVideo();
                setIsMuted(true);
                setAutoplayMutedNotice(true);
              } catch {
                setControlsVisible(true);
              }
            },
            onPlaybackQualityChange: (evt) => {
              if (settings.preferredQuality === "auto") {
                setActiveQuality("auto");
              } else if (evt.data) {
                setActiveQuality(evt.data);
              }
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                setHasStartedFrame(true);
                setIsPlaying(true);
                setIsEnded(false);
                setCountdown(null);
                setPlayerErrorCode(null);
                syncCaptionAndQualityOptions(evt.target);

                if (settings.captionLang && settings.captionLang !== "off") {
                  try {
                    evt.target.loadModule?.("captions");
                    evt.target.setOption?.("captions", "track", {
                      languageCode: settings.captionLang,
                    });
                  } catch {
                    // Ignore caption auto-apply errors.
                  }
                }

                const ytDuration = evt.target.getDuration();
                if (ytDuration > 0) setDuration(ytDuration);
              } else if (evt.data === 3) {
                setHasStartedFrame(true);
              } else if (evt.data === 2) {
                setIsPlaying(false);
                setControlsVisible(true);
                const t = evt.target.getCurrentTime();
                const d = evt.target.getDuration() || episode.durationSeconds;
                updateProgress(episode.videoId, t, d);
              } else if (evt.data === 0) {
                setIsPlaying(false);
                setIsEnded(true);
                setControlsVisible(true);
                const d = evt.target.getDuration() || episode.durationSeconds;
                updateProgress(episode.videoId, d, d);
                markAsWatched(episode.videoId, d);
                if (nextEpisode && settings.autoplayNext) {
                  setCountdown(10);
                }
              }
            },
            onError: (evt) => {
              setPlayerErrorCode(evt.data);
              setControlsVisible(true);
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setPlayerErrorCode(-1);
          setControlsVisible(true);
        }
      });

    return () => {
      cancelled = true;
      if (autoplayWatchdogRef.current !== null) {
        window.clearTimeout(autoplayWatchdogRef.current);
      }
      const activePlayer = playerRef.current;
      if (activePlayer) {
        try {
          const t = activePlayer.getCurrentTime();
          const d = activePlayer.getDuration() || episode.durationSeconds;
          if (t >= 1) {
            updateProgress(episode.videoId, t, d);
          }
          activePlayer.destroy();
        } catch {
          // Ignore cleanup errors.
        }
        playerRef.current = null;
      }
      host.replaceChildren();
    };
    // Keyed intentionally on active videoId + hydration only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.videoId, hydrated]);

  // Poll time + persist progress every 2s + flush on hide/unload.
  useEffect(() => {
    if (!playerReady) return;
    const pollId = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const t = player.getCurrentTime();
        const d = player.getDuration() || episode.durationSeconds;
        if (!isDraggingSeek) setCurrentTime(t);
        if (d > 0) setDuration(d);

        const now = Date.now();
        if (isPlaying && t >= 1 && now - lastSavedRef.current >= 2000) {
          lastSavedRef.current = now;
          updateProgress(episode.videoId, t, d);
        }
      } catch {
        // Ignore transient poll errors.
      }
    }, 250);

    const flushProgress = () => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const t = player.getCurrentTime();
        const d = player.getDuration() || episode.durationSeconds;
        if (t >= 1) updateProgress(episode.videoId, t, d);
      } catch {
        // Ignore flush error.
      }
    };

    window.addEventListener("pagehide", flushProgress);
    const onVis = () => {
      if (document.visibilityState === "hidden") flushProgress();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      window.clearInterval(pollId);
      window.removeEventListener("pagehide", flushProgress);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [
    playerReady,
    isPlaying,
    isDraggingSeek,
    episode.videoId,
    episode.durationSeconds,
    updateProgress,
  ]);

  // Also sync CSS landscape rotation fallback if arriving on mobile portrait while playing/fullscreen.
  useEffect(() => {
    const syncTimer = window.setTimeout(() => {
      if (isMobileViewport() && window.innerHeight > window.innerWidth) {
        setMobileCssLandscape(true);
        void enterMobileLandscapeFullscreen(rootRef.current).then(
          ({ needsCssLandscape }) => {
            if (!needsCssLandscape && window.innerWidth > window.innerHeight) {
              setMobileCssLandscape(false);
            }
          },
        );
      }
    }, 60);

    return () => {
      window.clearTimeout(syncTimer);
      void exitMobileLandscapeFullscreen();
    };
  }, []);

  // Track Fullscreen API & window resize so CSS landscape never double-rotates if hardware rotated.
  useEffect(() => {
    const onFullscreenChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (!fs && isMobileViewport()) {
        setMobileCssLandscape(false);
        void exitMobileLandscapeFullscreen();
      }
    };

    const onResize = () => {
      if (window.innerWidth > window.innerHeight && mobileCssLandscape) {
        setMobileCssLandscape(false);
      }
    };

    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileCssLandscape]);

  // Autoplay next countdown.
  useEffect(() => {
    if (countdown === null || !nextEpisode) return;
    if (countdown <= 0) {
      router.push(`/watch/player/${nextEpisode.videoId}`);
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, nextEpisode, router]);

  const enterMobileFullscreenIfNeeded = useCallback(async () => {
    if (!isMobileViewport()) return;
    const { needsCssLandscape } = await enterMobileLandscapeFullscreen(
      rootRef.current,
    );
    if (needsCssLandscape) {
      setMobileCssLandscape(true);
    }
  }, []);

  const handleExitPlayer = useCallback(async () => {
    setMobileCssLandscape(false);
    await exitMobileLandscapeFullscreen();
    router.push(backHref);
  }, [router, backHref]);

  const togglePlayPause = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isPlaying) {
        player.pauseVideo();
      } else {
        setIsEnded(false);
        setCountdown(null);
        if (autoplayMutedNotice) {
          player.unMute();
          player.setVolume(volume || 85);
          setIsMuted(false);
          setAutoplayMutedNotice(false);
        }
        player.playVideo();
        if (isMobileViewport() && !document.fullscreenElement && !mobileCssLandscape) {
          void enterMobileFullscreenIfNeeded();
        }
      }
      scheduleAutoHide();
    } catch {
      // Ignore toggle error.
    }
  }, [
    isPlaying,
    autoplayMutedNotice,
    volume,
    mobileCssLandscape,
    enterMobileFullscreenIfNeeded,
    scheduleAutoHide,
  ]);

  const unmuteFromBanner = () => {
    const player = playerRef.current;
    if (!player) return;
    try {
      player.unMute();
      player.setVolume(volume || 85);
      setIsMuted(false);
      setAutoplayMutedNotice(false);
      if (!isPlaying) player.playVideo();
      if (isMobileViewport() && !document.fullscreenElement && !mobileCssLandscape) {
        void enterMobileFullscreenIfNeeded();
      }
    } catch {
      // Ignore unmute error.
    }
  };

  const seekBy = useCallback(
    (deltaSeconds: number) => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const cur = player.getCurrentTime();
        const maxDur = player.getDuration() || duration;
        const target = Math.max(0, Math.min(maxDur, cur + deltaSeconds));
        player.seekTo(target, true);
        setCurrentTime(target);
        setIsEnded(false);
        setCountdown(null);
        updateProgress(episode.videoId, target, maxDur);
        scheduleAutoHide();
      } catch {
        // Ignore seek error.
      }
    },
    [duration, episode.videoId, updateProgress, scheduleAutoHide],
  );

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isMuted) {
        player.unMute();
        setIsMuted(false);
        setAutoplayMutedNotice(false);
        if (volume === 0) {
          player.setVolume(75);
          setVolume(75);
        }
      } else {
        player.mute();
        setIsMuted(true);
      }
      scheduleAutoHide();
    } catch {
      // Ignore mute error.
    }
  }, [isMuted, volume, scheduleAutoHide]);

  const handleVolumeChange = (nextVol: number) => {
    const player = playerRef.current;
    setVolume(nextVol);
    if (!player) return;
    try {
      player.setVolume(nextVol);
      if (nextVol === 0) {
        player.mute();
        setIsMuted(true);
      } else if (isMuted) {
        player.unMute();
        setIsMuted(false);
        setAutoplayMutedNotice(false);
      }
    } catch {
      // Ignore volume error.
    }
  };

  const handleSpeedChange = (rate: number) => {
    const player = playerRef.current;
    setPlaybackRate(rate);
    if (!player) return;
    try {
      player.setPlaybackRate(rate);
    } catch {
      // Ignore speed change error.
    }
  };

  const handleQualityChange = (qualityCode: string) => {
    const player = playerRef.current;
    setActiveQuality(qualityCode);
    updateSettings({ preferredQuality: qualityCode });
    if (!player) return;
    try {
      if (qualityCode === "auto") {
        player.setPlaybackQuality?.("default");
      } else {
        player.setPlaybackQuality?.(qualityCode);
        player.setPlaybackQualityRange?.(qualityCode, qualityCode);
      }
    } catch {
      // Ignore quality change errors.
    }
  };

  const handleCaptionSelect = (languageCode: string) => {
    const player = playerRef.current;
    setActiveCaptionCode(languageCode);
    updateSettings({ captionLang: languageCode });
    setCaptionMenuOpen(false);
    if (!player) return;
    try {
      if (languageCode === "off") {
        player.setOption?.("captions", "track", {});
        player.unloadModule?.("captions");
      } else {
        player.loadModule?.("captions");
        player.setOption?.("captions", "track", { languageCode });
      }
    } catch {
      // Ignore caption switch error when video lacks a language track.
    }
  };

  const toggleFullscreen = useCallback(async () => {
    if (document.fullscreenElement || mobileCssLandscape) {
      setMobileCssLandscape(false);
      await exitMobileLandscapeFullscreen();
    } else if (isMobileViewport()) {
      await enterMobileFullscreenIfNeeded();
    } else {
      await rootRef.current?.requestFullscreen?.();
    }
    scheduleAutoHide();
  }, [mobileCssLandscape, enterMobileFullscreenIfNeeded, scheduleAutoHide]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === " " || e.key === "k" || e.key === "K") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === "ArrowLeft" || e.key === "j" || e.key === "J") {
        e.preventDefault();
        seekBy(-10);
      } else if (e.key === "ArrowRight" || e.key === "l" || e.key === "L") {
        e.preventDefault();
        seekBy(10);
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        toggleMute();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        void toggleFullscreen();
      } else if (e.key === "Escape") {
        if (episodeDrawerOpen) {
          setEpisodeDrawerOpen(false);
        } else if (captionMenuOpen) {
          setCaptionMenuOpen(false);
        } else if (settingsMenuOpen) {
          setSettingsMenuOpen(false);
        } else if (document.fullscreenElement || mobileCssLandscape) {
          setMobileCssLandscape(false);
          void exitMobileLandscapeFullscreen();
        } else {
          void handleExitPlayer();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    togglePlayPause,
    seekBy,
    toggleMute,
    toggleFullscreen,
    episodeDrawerOpen,
    captionMenuOpen,
    settingsMenuOpen,
    mobileCssLandscape,
    handleExitPlayer,
  ]);

  // Pointer Seek computation (supports both standard horizontal and CSS-rotated 90deg mobile landscape)
  const computeSeekTime = (clientX: number, clientY: number): number => {
    const bar = seekBarRef.current;
    if (!bar || duration <= 0) return 0;
    const rect = bar.getBoundingClientRect();
    const ratio = mobileCssLandscape
      ? Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
      : Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  };

  const handleSeekPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingSeek(true);
    const t = computeSeekTime(e.clientX, e.clientY);
    setDragTime(t);
    setHoverSeekTime(t);
  };

  const handleSeekPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const t = computeSeekTime(e.clientX, e.clientY);
    setHoverSeekTime(t);
    if (!isDraggingSeek) return;
    setDragTime(t);
  };

  const handleSeekPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSeek) return;
    const t = computeSeekTime(e.clientX, e.clientY);
    setIsDraggingSeek(false);
    setDragTime(null);
    const player = playerRef.current;
    if (player) {
      player.seekTo(t, true);
      setCurrentTime(t);
      setIsEnded(false);
      setCountdown(null);
      updateProgress(episode.videoId, t, duration);
    }
    scheduleAutoHide();
  };

  const previewTime = dragTime !== null ? dragTime : hoverSeekTime;
  const previewRatio =
    previewTime !== null && duration > 0
      ? Math.max(0, Math.min(1, previewTime / duration))
      : 0;
  const previewPct = Math.max(8, Math.min(92, previewRatio * 100));
  const previewFrameSrc =
    previewRatio < 0.2
      ? episode.thumbnailFallback
      : previewRatio < 0.48
        ? `https://i.ytimg.com/vi/${episode.videoId}/hq1.jpg`
        : previewRatio < 0.76
          ? `https://i.ytimg.com/vi/${episode.videoId}/hq2.jpg`
          : `https://i.ytimg.com/vi/${episode.videoId}/hq3.jpg`;

  const mergedCaptionList = useMemo(() => {
    const byCode = new Map<string, string>();
    for (const track of captionTracks) {
      byCode.set(
        track.languageCode,
        track.displayName || track.languageName || track.languageCode,
      );
    }
    for (const fallback of CURATED_CAPTION_LANGS) {
      if (!byCode.has(fallback.code)) {
        byCode.set(fallback.code, fallback.label);
      }
    }
    return Array.from(byCode.entries()).map(([code, label]) => ({
      code,
      label,
      detectedFromVideo: captionTracks.some((t) => t.languageCode === code),
    }));
  }, [captionTracks]);

  const displayedTime = dragTime !== null ? dragTime : currentTime;
  const progressPct =
    duration > 0
      ? Math.min(100, Math.max(0, (displayedTime / duration) * 100))
      : 0;
  const inMyList = isInMyList("episode", episode.videoId);

  return (
    <div
      ref={rootRef}
      onMouseMove={scheduleAutoHide}
      onMouseLeave={() => {
        if (
          isPlaying &&
          !captionMenuOpen &&
          !settingsMenuOpen &&
          !episodeDrawerOpen
        ) {
          setControlsVisible(false);
        }
      }}
      className={`fixed inset-0 z-50 flex flex-col bg-black text-white select-none ${
        mobileCssLandscape ? "heartflix-mobile-rotated" : ""
      }`}
    >
      {/* Pure Video Viewport (YouTube UI cropped & masked) */}
      <div className="relative flex-1 overflow-hidden bg-black">
        {!hasStartedFrame && (
          <img
            src={episode.thumbnailFallback}
            alt={episode.title}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50"
          />
        )}

        {/* Overscan wrapper strips YouTube edge chrome & hides initial title flash */}
        <div
          ref={playerMountRef}
          className={`pointer-events-none absolute inset-0 h-full w-full transition-all duration-500 ${
            hasStartedFrame ? "opacity-100" : "opacity-0"
          } ${isPlaying ? "scale-[1.06]" : "scale-[1.02]"}`}
        />

        {/* Click-to-play/pause surface */}
        {playerErrorCode === null && !screenLocked && (
          <div
            onClick={() => {
              setCaptionMenuOpen(false);
              setSettingsMenuOpen(false);
              togglePlayPause();
            }}
            onDoubleClick={() => void toggleFullscreen()}
            className="absolute inset-0 z-10 cursor-pointer"
            aria-label={isPlaying ? "Pause video" : "Play video"}
          />
        )}

        {/* Screen Lock Floating Unlock Button */}
        {screenLocked && (
          <div className="absolute inset-0 z-30 flex items-end justify-center pb-8">
            <button
              type="button"
              onClick={() => {
                setScreenLocked(false);
                scheduleAutoHide();
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-black/80 px-4 py-2 text-xs font-semibold text-white shadow-xl backdrop-blur-md touch-manipulation active:scale-95"
            >
              <Lock className="h-3.5 w-3.5 text-[#e50914]" />
              Screen Locked · Tap to Unlock
            </button>
          </div>
        )}

        {/* Netflix Pause / Idle Mask Screen (hides YouTube's "More Videos" pause shelf cleanly) */}
        {playerErrorCode === null && !isPlaying && !isEnded && (
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/74 px-6 text-center backdrop-blur-[4px]">
            <p className="text-[11px] font-semibold tracking-[0.22em] text-neutral-400 uppercase">
              {hasStartedFrame ? "Paused" : "Ready to Stream"}
            </p>
            <h2 className="mt-1.5 max-w-2xl text-lg font-bold text-white sm:text-2xl">
              {episode.seriesTitle}
              {episode.episodeNumber !== undefined
                ? ` · EP.${episode.episodeNumber}`
                : ""}
            </h2>
            <p className="mt-1 line-clamp-1 max-w-xl text-xs text-neutral-300 sm:text-sm">
              {episode.title}
            </p>

            <button
              type="button"
              onClick={togglePlayPause}
              className="pointer-events-auto group mt-5 inline-flex items-center gap-3 rounded-full bg-white px-6 py-3 text-sm font-bold text-black shadow-2xl transition hover:scale-105 hover:bg-neutral-200"
              aria-label="Play / Resume Fullscreen"
            >
              <Play className="h-5 w-5 fill-black" />
              <span>
                {savedEntry && savedEntry.currentTime > 5 && !hasStartedFrame
                  ? `Resume ${formatSecondsClock(savedEntry.currentTime)}`
                  : hasStartedFrame
                    ? "Resume"
                    : "Play"}
              </span>
            </button>

            {savedEntry && !hasStartedFrame && (
              <p className="mt-2.5 text-[11px] text-neutral-400">
                Last watched {formatLastWatchedRelative(savedEntry.updatedAt)}
              </p>
            )}
          </div>
        )}

        {/* Tap to Unmute Pill when browser blocked unmuted autoplay */}
        {autoplayMutedNotice && isPlaying && isMuted && !isEnded && (
          <div className="absolute top-16 left-1/2 z-30 -translate-x-1/2 sm:top-20">
            <button
              type="button"
              onClick={unmuteFromBanner}
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/80 px-4 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:border-white hover:bg-[#e50914]"
            >
              <VolumeX className="h-3.5 w-3.5" />
              Muted by browser · Tap to Unmute
            </button>
          </div>
        )}

        {/* Embed Error Recovery */}
        {playerErrorCode !== null && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/90 px-6 text-center">
            <p className="text-base font-semibold text-white sm:text-lg">
              Embedded stream could not load (Code {playerErrorCode}).
            </p>
            <p className="mt-2 max-w-md text-xs text-neutral-300 sm:text-sm">
              You can watch the official upload directly on YouTube or go back
              to {episode.seriesTitle}.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <a
                href={episode.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded bg-white px-5 py-2 text-xs font-semibold text-black hover:bg-neutral-200 sm:text-sm"
              >
                Open on YouTube <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => void handleExitPlayer()}
                className="rounded border border-white/30 px-5 py-2 text-xs font-medium text-white hover:bg-white/10 sm:text-sm"
              >
                Back to Series
              </button>
            </div>
          </div>
        )}

        {/* End-of-Video Next Episode Overlay */}
        {isEnded && playerErrorCode === null && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/85 px-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-md border border-white/15 bg-[#181818] p-5 shadow-2xl sm:p-6">
              {nextEpisode ? (
                <>
                  <p className="text-[11px] font-bold tracking-[0.2em] text-neutral-400 uppercase">
                    {countdown !== null
                      ? `Next Episode in ${countdown}s`
                      : "Up Next"}
                  </p>
                  <div className="mt-3 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                    <img
                      src={nextEpisode.thumbnailFallback}
                      alt={nextEpisode.title}
                      className="aspect-video w-full rounded object-cover sm:w-44"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] text-neutral-400">
                        {nextEpisode.seriesTitle}
                        {nextEpisode.episodeNumber !== undefined
                          ? ` · EP.${nextEpisode.episodeNumber}`
                          : ""}
                      </p>
                      <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold text-white sm:text-base">
                        {nextEpisode.title}
                      </h3>
                      <p className="mt-1 text-xs text-neutral-400">
                        {nextEpisode.duration}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/watch/player/${nextEpisode.videoId}`}
                      className="inline-flex items-center gap-2 rounded bg-white px-5 py-2 text-xs font-bold text-black hover:bg-neutral-200 sm:text-sm"
                    >
                      <Play className="h-4 w-4 fill-black" />
                      Play Now
                    </Link>
                    {countdown !== null && (
                      <button
                        type="button"
                        onClick={() => setCountdown(null)}
                        className="rounded border border-white/30 px-4 py-2 text-xs font-medium text-white hover:bg-white/10 sm:text-sm"
                      >
                        Cancel Autoplay
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsEnded(false);
                        setCountdown(null);
                        playerRef.current?.seekTo(0, true);
                        playerRef.current?.playVideo();
                      }}
                      className="rounded border border-white/20 px-4 py-2 text-xs text-neutral-300 hover:bg-white/10 hover:text-white sm:text-sm"
                    >
                      Watch Again
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <p className="text-[11px] font-bold tracking-[0.2em] text-neutral-400 uppercase">
                    Completed · Saved to Watch It Again
                  </p>
                  <h3 className="mt-2 text-base font-semibold text-white sm:text-lg">
                    {episode.title}
                  </h3>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEnded(false);
                        playerRef.current?.seekTo(0, true);
                        playerRef.current?.playVideo();
                      }}
                      className="rounded bg-white px-5 py-2 text-xs font-bold text-black hover:bg-neutral-200 sm:text-sm"
                    >
                      Watch Again
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExitPlayer()}
                      className="rounded border border-white/30 px-5 py-2 text-xs font-medium text-white hover:bg-white/10 sm:text-sm"
                    >
                      Back to {series?.title ?? "Heartflix"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Netflix Top Chrome */}
        {!screenLocked && (
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/90 via-black/45 to-transparent px-4 pt-3.5 pb-10 transition-opacity duration-300 sm:px-7 ${
            controlsVisible || !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="pointer-events-auto flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => void handleExitPlayer()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-white/20"
                aria-label="Back to browse (portrait)"
                title="Back (returns mobile to portrait)"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div className="flex min-w-0 items-center gap-2.5">
                <HeartflixLogo className="hidden h-4 w-auto shrink-0 sm:block" />
                <span className="hidden h-3.5 w-px bg-white/20 sm:block" />
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-medium text-neutral-300">
                    {episode.seriesTitle}
                    {episode.episodeNumber !== undefined
                      ? ` · EP.${episode.episodeNumber}`
                      : ""}
                  </p>
                  <h1 className="truncate text-xs font-semibold text-white sm:text-sm">
                    {episode.title}
                  </h1>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => toggleWatched(episode.videoId)}
                className={`hidden items-center gap-1 rounded px-2.5 py-1.5 text-[11px] font-medium transition md:inline-flex ${
                  alreadyWatched
                    ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50"
                    : "bg-black/45 text-neutral-300 ring-1 ring-white/20 hover:ring-white/50 hover:text-white"
                }`}
                title="Mark episode watched"
              >
                <Eye className="h-3.5 w-3.5" />
                {alreadyWatched ? "Watched" : "Mark Watched"}
              </button>

              <button
                type="button"
                onClick={() => toggleMyList("episode", episode.videoId)}
                className="hidden items-center gap-1 rounded bg-black/45 px-2.5 py-1.5 text-[11px] font-medium text-neutral-200 ring-1 ring-white/20 transition hover:ring-white/50 sm:inline-flex"
              >
                {inMyList ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> My List
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" /> My List
                  </>
                )}
              </button>

              {series && series.episodes.length > 1 && (
                <button
                  type="button"
                  onClick={() => setEpisodeDrawerOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded bg-black/45 px-2.5 py-1.5 text-xs font-medium text-neutral-100 ring-1 ring-white/20 transition hover:ring-white/50"
                >
                  <ListVideo className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Episodes</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setScreenLocked(true)}
                className="inline-flex h-8 w-8 items-center justify-center rounded bg-black/45 text-neutral-200 ring-1 ring-white/20 transition hover:ring-white/50 sm:hidden"
                aria-label="Lock player screen"
                title="Lock screen"
              >
                <Unlock className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
        )}

        {/* Netflix Compact Bottom Control HUD */}
        {!screenLocked && (
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/95 via-black/60 to-transparent px-4 pt-12 pb-3.5 transition-opacity duration-300 sm:px-7 sm:pb-4 ${
            controlsVisible || !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="pointer-events-auto space-y-2">
            {/* Compact Red Netflix Seek Scrubber with Frame Preview Window */}
            <div className="relative flex items-center gap-3">
              {previewTime !== null && duration > 0 && (
                <div
                  style={{ left: `${previewPct}%` }}
                  className="pointer-events-none absolute bottom-7 z-30 w-36 -translate-x-1/2 overflow-hidden rounded border border-white/25 bg-[#141414] shadow-2xl sm:w-44"
                >
                  <div className="relative aspect-video w-full bg-black">
                    <img
                      src={previewFrameSrc}
                      onError={(e) => {
                        if (e.currentTarget.src !== episode.thumbnailFallback) {
                          e.currentTarget.src = episode.thumbnailFallback;
                        }
                      }}
                      alt={`Frame preview at ${formatSecondsClock(previewTime)}`}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/25">
                      <div
                        className="h-full bg-[#e50914]"
                        style={{ width: `${previewRatio * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between px-2 py-1 text-[11px] font-bold text-white tabular-nums">
                    <span>{formatSecondsClock(previewTime)}</span>
                    <span className="text-[10px] font-medium text-neutral-400">
                      {Math.round(previewRatio * 100)}%
                    </span>
                  </div>
                </div>
              )}

              <div
                ref={seekBarRef}
                onPointerDown={handleSeekPointerDown}
                onPointerMove={handleSeekPointerMove}
                onPointerUp={handleSeekPointerUp}
                onPointerLeave={() => {
                  if (!isDraggingSeek) setHoverSeekTime(null);
                }}
                role="slider"
                aria-label="Seek timeline"
                aria-valuemin={0}
                aria-valuemax={Math.floor(duration)}
                aria-valuenow={Math.floor(displayedTime)}
                tabIndex={0}
                className="group/seek relative flex h-5 flex-1 cursor-pointer items-center touch-none"
              >
                <div className="h-[3px] w-full overflow-hidden rounded-full bg-white/30 transition-all group-hover/seek:h-[5px]">
                  <div
                    className="h-full bg-[#e50914]"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div
                  className="absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-[#e50914] opacity-0 shadow transition-opacity group-hover/seek:opacity-100"
                  style={{ left: `${progressPct}%` }}
                />
              </div>

              <span className="shrink-0 text-[11px] font-medium text-neutral-200 tabular-nums">
                {formatSecondsClock(displayedTime)} /{" "}
                {formatSecondsClock(duration)}
              </span>
            </div>

            {/* Compact Control Buttons */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 sm:gap-2.5">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white transition hover:bg-white/15"
                  aria-label={isPlaying ? "Pause (Space)" : "Play (Space)"}
                  title={isPlaying ? "Pause (Space)" : "Play (Space)"}
                >
                  {isPlaying ? (
                    <Pause className="h-5 w-5 fill-white" />
                  ) : (
                    <Play className="ml-0.5 h-5 w-5 fill-white" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => seekBy(-10)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-200 transition hover:bg-white/15 hover:text-white"
                  aria-label="Rewind 10 seconds"
                  title="Rewind 10s"
                >
                  <RotateCcw className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                </button>

                <button
                  type="button"
                  onClick={() => seekBy(10)}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-200 transition hover:bg-white/15 hover:text-white"
                  aria-label="Forward 10 seconds"
                  title="Forward 10s"
                >
                  <RotateCw className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                </button>

                {/* Volume */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-200 transition hover:bg-white/15 hover:text-white"
                    aria-label={isMuted ? "Unmute (M)" : "Mute (M)"}
                    title={isMuted ? "Unmute (M)" : "Mute (M)"}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                    ) : (
                      <Volume2 className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    aria-label="Volume"
                    className="hidden h-1 w-16 cursor-pointer accent-[#e50914] sm:block"
                  />
                </div>

                {/* Prev / Next Episode */}
                <div className="relative hidden items-center gap-1 border-l border-white/15 pl-2.5 md:flex">
                  {prevEpisode && (
                    <Link
                      href={`/watch/player/${prevEpisode.videoId}`}
                      className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-neutral-300 transition hover:bg-white/10 hover:text-white"
                      title={`Previous: ${prevEpisode.title}`}
                    >
                      <SkipBack className="h-3.5 w-3.5" /> Prev
                    </Link>
                  )}
                  {nextEpisode && (
                    <div
                      className="relative"
                      onMouseEnter={() => setNextPreviewOpen(true)}
                      onMouseLeave={() => setNextPreviewOpen(false)}
                    >
                      <Link
                        href={`/watch/player/${nextEpisode.videoId}`}
                        className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-neutral-200 transition hover:bg-white/10 hover:text-white"
                      >
                        Next <SkipForward className="h-3.5 w-3.5" />
                      </Link>
                      {nextPreviewOpen && (
                        <div className="absolute bottom-9 left-0 z-30 w-68 overflow-hidden rounded border border-white/15 bg-[#181818] shadow-2xl">
                          <div className="border-b border-white/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                            Next Episode
                          </div>
                          <div className="flex gap-2.5 p-2.5">
                            <img
                              src={nextEpisode.thumbnailFallback}
                              alt={nextEpisode.title}
                              className="aspect-video w-24 shrink-0 rounded object-cover"
                            />
                            <div className="min-w-0">
                              <p className="text-[10px] text-neutral-400">
                                {nextEpisode.episodeNumber !== undefined
                                  ? `EP.${nextEpisode.episodeNumber} · `
                                  : ""}
                                {nextEpisode.duration}
                              </p>
                              <p className="mt-0.5 line-clamp-2 text-xs font-medium text-white">
                                {nextEpisode.title}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Right Cluster: Multi-Language Subtitles, Resolution + Speed Settings, Fullscreen */}
              <div className="flex items-center gap-1 sm:gap-2">
                {/* Subtitle Language Menu */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setCaptionMenuOpen((v) => !v);
                      setSettingsMenuOpen(false);
                    }}
                    className={`inline-flex h-8 items-center gap-1 rounded px-2 text-[11px] font-semibold transition ${
                      activeCaptionCode !== "off"
                        ? "bg-white text-black"
                        : "text-neutral-200 hover:bg-white/15 hover:text-white"
                    }`}
                    aria-label="Subtitles language"
                    aria-expanded={captionMenuOpen}
                    title="Subtitles / CC"
                  >
                    <Captions className="h-4 w-4" />
                    <span className="hidden sm:inline uppercase">
                      {activeCaptionCode === "off" ? "CC" : activeCaptionCode}
                    </span>
                  </button>

                  {captionMenuOpen && (
                    <div className="absolute right-0 bottom-10 z-30 w-56 rounded border border-white/15 bg-[#181818] py-1.5 shadow-2xl">
                      <p className="border-b border-white/10 px-3 pb-1.5 text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                        Subtitles / Captions
                      </p>
                      <div className="max-h-56 overflow-y-auto py-1">
                        <button
                          type="button"
                          onClick={() => handleCaptionSelect("off")}
                          className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition hover:bg-white/10 ${
                            activeCaptionCode === "off"
                              ? "font-semibold text-white"
                              : "text-neutral-300"
                          }`}
                        >
                          <span>Off</span>
                          {activeCaptionCode === "off" && (
                            <Check className="h-3.5 w-3.5 text-[#e50914]" />
                          )}
                        </button>
                        {mergedCaptionList.map((track) => (
                          <button
                            key={track.code}
                            type="button"
                            onClick={() => handleCaptionSelect(track.code)}
                            className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs transition hover:bg-white/10 ${
                              activeCaptionCode === track.code
                                ? "font-semibold text-white"
                                : "text-neutral-300"
                            }`}
                          >
                            <span className="truncate">{track.label}</span>
                            {activeCaptionCode === track.code && (
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#e50914]" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Quality / Resolution + Speed Popover */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setSettingsMenuOpen((v) => !v);
                      setCaptionMenuOpen(false);
                    }}
                    className="inline-flex h-8 items-center gap-1.5 rounded px-2 text-[11px] font-semibold text-neutral-200 transition hover:bg-white/15 hover:text-white"
                    aria-label="Resolution and playback speed"
                    aria-expanded={settingsMenuOpen}
                    title="Resolution & Speed"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {activeQuality === "auto"
                        ? "Auto"
                        : QUALITY_LABELS[activeQuality]?.split(" ")[0] ??
                          activeQuality}
                    </span>
                    <span className="text-neutral-400">· {playbackRate}x</span>
                  </button>

                  {settingsMenuOpen && (
                    <div className="absolute right-0 bottom-10 z-30 grid w-72 grid-cols-2 divide-x divide-white/10 rounded border border-white/15 bg-[#181818] py-2 shadow-2xl">
                      {/* Resolution column */}
                      <div className="px-2">
                        <p className="px-2 pb-1.5 text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                          Resolution
                        </p>
                        <div className="max-h-48 space-y-0.5 overflow-y-auto">
                          {qualityLevels.map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => handleQualityChange(q)}
                              className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] transition hover:bg-white/10 ${
                                activeQuality === q
                                  ? "font-semibold text-white"
                                  : "text-neutral-300"
                              }`}
                            >
                              <span className="truncate">
                                {QUALITY_LABELS[q] ?? q}
                              </span>
                              {activeQuality === q && (
                                <Check className="h-3 w-3 shrink-0 text-[#e50914]" />
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Speed column */}
                      <div className="px-2">
                        <p className="flex items-center gap-1 px-2 pb-1.5 text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                          <Gauge className="h-3 w-3" /> Speed
                        </p>
                        <div className="space-y-0.5">
                          {SPEED_OPTIONS.map((rate) => (
                            <button
                              key={rate}
                              type="button"
                              onClick={() => handleSpeedChange(rate)}
                              className={`flex w-full items-center justify-between rounded px-2 py-1 text-left text-[11px] transition hover:bg-white/10 ${
                                playbackRate === rate
                                  ? "font-semibold text-white"
                                  : "text-neutral-300"
                              }`}
                            >
                              <span>
                                {rate}x {rate === 1 ? "(Normal)" : ""}
                              </span>
                              {playbackRate === rate && (
                                <Check className="h-3 w-3 shrink-0 text-[#e50914]" />
                              )}
                            </button>
                          ))}
                        </div>
                        <label className="mt-2 flex cursor-pointer items-center gap-1.5 border-t border-white/10 px-2 pt-2 text-[10px] text-neutral-300">
                          <input
                            type="checkbox"
                            checked={settings.autoplayNext}
                            onChange={(e) =>
                              updateSettings({ autoplayNext: e.target.checked })
                            }
                            className="h-3 w-3 accent-[#e50914]"
                          />
                          Autoplay Next
                        </label>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-200 transition hover:bg-white/15 hover:text-white"
                  aria-label={
                    isFullscreen || mobileCssLandscape
                      ? "Exit fullscreen (F)"
                      : "Fullscreen (F)"
                  }
                  title={
                    isFullscreen || mobileCssLandscape
                      ? "Exit Fullscreen (F)"
                      : "Fullscreen / Mobile Landscape (F)"
                  }
                >
                  {isFullscreen || mobileCssLandscape ? (
                    <Minimize className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  ) : (
                    <Maximize className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>

      {/* Slide-over Episodes Drawer */}
      {episodeDrawerOpen && series && (
        <aside className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l border-white/15 bg-[#161616] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <p className="text-[11px] text-neutral-400">Up Next in Series</p>
              <h2 className="text-sm font-semibold text-white">
                {series.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setEpisodeDrawerOpen(false)}
              className="rounded px-2.5 py-1 text-xs font-medium text-neutral-300 hover:bg-white/10 hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="flex-1 divide-y divide-white/10 overflow-y-auto p-2">
            {series.episodes.map((ep, idx) => {
              const current = ep.videoId === episode.videoId;
              const prog = getProgressForVideo(ep.videoId);
              const done = isWatched(ep.videoId);
              const pct =
                prog && prog.durationSeconds > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (prog.currentTime / prog.durationSeconds) * 100,
                      ),
                    )
                  : 0;

              return (
                <Link
                  key={ep.videoId}
                  href={`/watch/player/${ep.videoId}`}
                  onClick={() => setEpisodeDrawerOpen(false)}
                  className={`flex items-center gap-3 rounded p-2 transition ${
                    current
                      ? "bg-white/15 ring-1 ring-white/30"
                      : "hover:bg-white/5"
                  }`}
                >
                  <span className="w-6 shrink-0 text-center text-xs text-neutral-400 tabular-nums">
                    {ep.episodeNumber !== undefined ? ep.episodeNumber : idx + 1}
                  </span>
                  <div className="relative aspect-video w-24 shrink-0 overflow-hidden rounded bg-black">
                    <img
                      src={ep.thumbnailFallback}
                      alt={ep.title}
                      className="h-full w-full object-cover"
                    />
                    {pct > 0 && (
                      <span className="absolute inset-x-0 bottom-0 h-1 bg-white/30">
                        <span
                          className="block h-full bg-[#e50914]"
                          style={{ width: `${pct}%` }}
                        />
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-medium text-white">
                      {ep.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-400">
                      {current
                        ? "Playing Now · "
                        : done
                          ? "Watched · "
                          : prog
                            ? `Resume ${formatSecondsClock(prog.currentTime)} · `
                            : ""}
                      {ep.duration}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </aside>
      )}
    </div>
  );
}
