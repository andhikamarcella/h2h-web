"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Captions,
  ExternalLink,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ListVideo,
  Check,
  Plus,
} from "lucide-react";
import type { WatchEpisode, WatchSeries } from "@/lib/watch/catalog";
import { ensureYouTubeIframeAPI, type YTPlayerInstance } from "@/lib/watch/yt-api";
import { useWatch } from "./WatchContext";
import { formatSecondsClock } from "./watch-helpers";

interface NetflixPlayerProps {
  episode: WatchEpisode;
  series: WatchSeries | null;
  prevEpisode: WatchEpisode | null;
  nextEpisode: WatchEpisode | null;
}

const SPEED_OPTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function NetflixPlayer({
  episode,
  series,
  prevEpisode,
  nextEpisode,
}: NetflixPlayerProps) {
  const router = useRouter();
  const {
    getProgressForVideo,
    updateProgress,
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
  const lastSavedRef = useRef<number>(0);

  const [playerReady, setPlayerReady] = useState(false);
  const [playerError, setPlayerError] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(episode.durationSeconds || 0);
  const [volume, setVolume] = useState(100);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [captionsEnabled, setCaptionsEnabled] = useState(false);
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [episodeDrawerOpen, setEpisodeDrawerOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [isDraggingSeek, setIsDraggingSeek] = useState(false);
  const [dragTime, setDragTime] = useState<number | null>(null);

  const scheduleAutoHide = useCallback(() => {
    setControlsVisible(true);
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      if (isPlaying && !isDraggingSeek && !speedMenuOpen && !episodeDrawerOpen) {
        setControlsVisible(false);
      }
    }, 3000);
  }, [isPlaying, isDraggingSeek, speedMenuOpen, episodeDrawerOpen]);

  // Mount YouTube IFrame API player cleanly for the active episode.
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    const host = playerMountRef.current;
    if (!host) return;

    const mountNode = document.createElement("div");
    mountNode.className = "h-full w-full";
    host.replaceChildren(mountNode);

    const saved = getProgressForVideo(episode.videoId);
    const maxCap =
      saved && saved.durationSeconds > 0
        ? saved.durationSeconds * 0.94
        : Number.POSITIVE_INFINITY;
    const startAt =
      saved && saved.currentTime > 5 && saved.currentTime < maxCap
        ? saved.currentTime
        : 0;

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(mountNode, {
          videoId: episode.videoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            disablekb: 1,
            cc_load_policy: 0,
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
              setPlayerError(false);
              const ytDuration = evt.target.getDuration();
              if (ytDuration > 0) {
                setDuration(ytDuration);
              }
              setVolume(evt.target.getVolume());
              setIsMuted(evt.target.isMuted());
              evt.target.playVideo();
            },
            onStateChange: (evt) => {
              // 1 = PLAYING, 2 = PAUSED, 0 = ENDED, 3 = BUFFERING
              if (evt.data === 1) {
                setIsPlaying(true);
                setIsEnded(false);
                setCountdown(null);
                const ytDuration = evt.target.getDuration();
                if (ytDuration > 0) setDuration(ytDuration);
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
                if (nextEpisode && settings.autoplayNext) {
                  setCountdown(10);
                }
              }
            },
            onError: () => {
              setPlayerError(true);
              setControlsVisible(true);
            },
          },
        });
        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setPlayerError(true);
          setControlsVisible(true);
        }
      });

    return () => {
      cancelled = true;
      const activePlayer = playerRef.current;
      if (activePlayer) {
        try {
          const t = activePlayer.getCurrentTime();
          const d = activePlayer.getDuration() || episode.durationSeconds;
          if (t > 3) {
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
    // Intentionally keyed on episode.videoId and hydration only; autoplayNext is read at end event.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [episode.videoId, hydrated]);

  // Poll YouTube IFrame API time & persist watch progress every ~4s while playing.
  useEffect(() => {
    if (!playerReady) return;
    const pollId = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const t = player.getCurrentTime();
        const d = player.getDuration() || episode.durationSeconds;
        if (!isDraggingSeek) {
          setCurrentTime(t);
        }
        if (d > 0) setDuration(d);

        const now = Date.now();
        if (isPlaying && now - lastSavedRef.current >= 4000) {
          lastSavedRef.current = now;
          updateProgress(episode.videoId, t, d);
        }
      } catch {
        // Ignore transient YT poll errors.
      }
    }, 250);

    return () => window.clearInterval(pollId);
  }, [
    playerReady,
    isPlaying,
    isDraggingSeek,
    episode.videoId,
    episode.durationSeconds,
    updateProgress,
  ]);

  // Autoplay countdown timer when episode completes.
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

  // Track Fullscreen API state.
  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const togglePlayPause = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isPlaying) {
        player.pauseVideo();
      } else {
        setIsEnded(false);
        setCountdown(null);
        player.playVideo();
      }
      scheduleAutoHide();
    } catch {
      // Ignore YT call errors.
    }
  }, [isPlaying, scheduleAutoHide]);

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
        scheduleAutoHide();
      } catch {
        // Ignore seek errors.
      }
    },
    [duration, scheduleAutoHide],
  );

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (isMuted) {
        player.unMute();
        setIsMuted(false);
        if (volume === 0) {
          player.setVolume(70);
          setVolume(70);
        }
      } else {
        player.mute();
        setIsMuted(true);
      }
      scheduleAutoHide();
    } catch {
      // Ignore mute errors.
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
      }
    } catch {
      // Ignore volume error.
    }
  };

  const handleSpeedChange = (rate: number) => {
    const player = playerRef.current;
    setPlaybackRate(rate);
    setSpeedMenuOpen(false);
    if (!player) return;
    try {
      player.setPlaybackRate(rate);
    } catch {
      // Ignore playback rate errors.
    }
  };

  const toggleCaptions = () => {
    const player = playerRef.current;
    const next = !captionsEnabled;
    setCaptionsEnabled(next);
    if (!player) return;
    try {
      if (next) {
        player.loadModule?.("captions");
        player.setOption?.("captions", "track", { languageCode: "en" });
      } else {
        player.setOption?.("captions", "track", {});
        player.unloadModule?.("captions");
      }
    } catch {
      // Ignore caption module errors on videos without tracks.
    }
  };

  const toggleFullscreen = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!document.fullscreenElement) {
      void root.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
    scheduleAutoHide();
  }, [scheduleAutoHide]);

  // Global keyboard shortcuts inside the player (ignored when typing in inputs).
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
        toggleFullscreen();
      } else if (e.key === "Escape") {
        if (episodeDrawerOpen) {
          setEpisodeDrawerOpen(false);
        } else if (speedMenuOpen) {
          setSpeedMenuOpen(false);
        } else if (!document.fullscreenElement) {
          router.push(series ? `/watch/series/${series.slug}` : "/watch");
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
    speedMenuOpen,
    router,
    series,
  ]);

  // Pointer click + drag seek bar computation.
  const computeSeekTime = (clientX: number): number => {
    const bar = seekBarRef.current;
    if (!bar || duration <= 0) return 0;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  };

  const handleSeekPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDraggingSeek(true);
    const t = computeSeekTime(e.clientX);
    setDragTime(t);
  };

  const handleSeekPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSeek) return;
    const t = computeSeekTime(e.clientX);
    setDragTime(t);
  };

  const handleSeekPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingSeek) return;
    const t = computeSeekTime(e.clientX);
    setIsDraggingSeek(false);
    setDragTime(null);
    const player = playerRef.current;
    if (player) {
      player.seekTo(t, true);
      setCurrentTime(t);
      setIsEnded(false);
      setCountdown(null);
    }
    scheduleAutoHide();
  };

  const displayedTime = dragTime !== null ? dragTime : currentTime;
  const progressPct =
    duration > 0 ? Math.min(100, Math.max(0, (displayedTime / duration) * 100)) : 0;

  const inMyList = isInMyList("episode", episode.videoId);
  const backHref = series ? `/watch/series/${series.slug}` : "/watch";

  return (
    <div
      ref={rootRef}
      onMouseMove={scheduleAutoHide}
      onMouseLeave={() => {
        if (isPlaying && !speedMenuOpen && !episodeDrawerOpen) {
          setControlsVisible(false);
        }
      }}
      className="fixed inset-0 z-50 flex flex-col bg-black text-white select-none"
    >
      {/* YouTube Player Viewport */}
      <div className="relative flex-1 overflow-hidden bg-black">
        {/* Fallback poster visible prior to first video frame */}
        {!playerReady && (
          <img
            src={episode.thumbnailFallback}
            alt={episode.title}
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          />
        )}

        <div
          ref={playerMountRef}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Click-to-play/pause interactive surface */}
        <div
          onClick={togglePlayPause}
          onDoubleClick={toggleFullscreen}
          className="absolute inset-0 z-10 cursor-pointer"
          aria-label={isPlaying ? "Pause video" : "Play video"}
        />

        {/* Embed Error Fallback */}
        {playerError && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-black/85 px-6 text-center">
            <p className="text-lg font-semibold text-white">
              Embedded playback was interrupted for this video.
            </p>
            <p className="mt-2 max-w-md text-sm text-neutral-300">
              You can watch the official upload directly on YouTube or continue
              to another episode in {episode.seriesTitle}.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <a
                href={episode.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-neutral-200"
              >
                Open on YouTube <ExternalLink className="h-4 w-4" />
              </a>
              <Link
                href={backHref}
                className="rounded border border-white/30 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
              >
                Back to Series
              </Link>
            </div>
          </div>
        )}

        {/* End-of-Video Next Episode / Replay Overlay */}
        {isEnded && !playerError && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/80 px-4 backdrop-blur-sm">
            <div className="w-full max-w-xl rounded-lg border border-white/15 bg-[#181818] p-6 shadow-2xl">
              {nextEpisode ? (
                <>
                  <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                    {countdown !== null
                      ? `Up Next in ${countdown}s`
                      : "Next Episode"}
                  </p>
                  <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <img
                      src={nextEpisode.thumbnailFallback}
                      alt={nextEpisode.title}
                      className="aspect-video w-full rounded object-cover sm:w-48"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-neutral-400">
                        {nextEpisode.seriesTitle}
                        {nextEpisode.episodeNumber !== undefined
                          ? ` · EP.${nextEpisode.episodeNumber}`
                          : ""}
                      </p>
                      <h3 className="mt-1 line-clamp-2 text-base font-semibold text-white">
                        {nextEpisode.title}
                      </h3>
                      <p className="mt-1 text-xs text-neutral-400">
                        {nextEpisode.duration}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/watch/player/${nextEpisode.videoId}`}
                      className="inline-flex items-center gap-2 rounded bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-neutral-200"
                    >
                      <Play className="h-4 w-4 fill-black" />
                      Play Now
                    </Link>
                    {countdown !== null && (
                      <button
                        type="button"
                        onClick={() => setCountdown(null)}
                        className="rounded border border-white/30 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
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
                      className="rounded border border-white/20 px-4 py-2.5 text-sm text-neutral-300 hover:bg-white/10 hover:text-white"
                    >
                      Replay
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <p className="text-xs font-semibold tracking-[0.2em] text-neutral-400 uppercase">
                    Finished Series Episode
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-white">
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
                      className="rounded bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-neutral-200"
                    >
                      Replay
                    </button>
                    <Link
                      href={backHref}
                      className="rounded border border-white/30 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
                    >
                      Back to {series?.title ?? "Watch"}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Top Bar Overlay */}
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-black/85 via-black/45 to-transparent px-4 pt-4 pb-12 transition-opacity duration-300 sm:px-8 ${
            controlsVisible || !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="pointer-events-auto flex items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href={backHref}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-white/20"
                aria-label="Back to series"
              >
                <ArrowLeft className="h-5 w-5" />
              </Link>
              <div className="min-w-0">
                <p className="text-xs font-medium text-neutral-300">
                  {episode.seriesTitle}
                  {episode.episodeNumber !== undefined
                    ? ` · EP.${episode.episodeNumber}`
                    : ""}
                </p>
                <h1 className="truncate text-sm font-semibold text-white sm:text-base">
                  {episode.title}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => toggleMyList("episode", episode.videoId)}
                className="hidden items-center gap-1.5 rounded border border-white/25 bg-black/50 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-white/60 hover:text-white sm:inline-flex"
              >
                {inMyList ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> In My List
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
                  className="inline-flex items-center gap-1.5 rounded border border-white/25 bg-black/50 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-white/60 hover:text-white"
                >
                  <ListVideo className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Episodes</span>
                </button>
              )}

              <a
                href={episode.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-white/25 bg-black/50 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-white/60 hover:text-white"
                title="Open on YouTube"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden md:inline">YouTube</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Controls Bar */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 pt-14 pb-5 transition-opacity duration-300 sm:px-8 ${
            controlsVisible || !isPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="pointer-events-auto space-y-3">
            {/* Interactive Click & Drag Seek Progress Bar */}
            <div className="flex items-center gap-3">
              <div
                ref={seekBarRef}
                onPointerDown={handleSeekPointerDown}
                onPointerMove={handleSeekPointerMove}
                onPointerUp={handleSeekPointerUp}
                role="slider"
                aria-label="Seek timeline"
                aria-valuemin={0}
                aria-valuemax={Math.floor(duration)}
                aria-valuenow={Math.floor(displayedTime)}
                tabIndex={0}
                className="group/seek relative flex h-5 flex-1 cursor-pointer items-center touch-none"
              >
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/30 transition-all group-hover/seek:h-1.5">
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

              <span className="shrink-0 text-xs font-medium text-neutral-200 tabular-nums">
                {formatSecondsClock(displayedTime)} /{" "}
                {formatSecondsClock(duration)}
              </span>
            </div>

            {/* Primary Control Buttons Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 sm:gap-4">
                <button
                  type="button"
                  onClick={togglePlayPause}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15"
                  aria-label={isPlaying ? "Pause (Space)" : "Play (Space)"}
                  title={isPlaying ? "Pause (Space)" : "Play (Space)"}
                >
                  {isPlaying ? (
                    <Pause className="h-6 w-6 fill-white" />
                  ) : (
                    <Play className="ml-0.5 h-6 w-6 fill-white" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => seekBy(-10)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full text-neutral-200 transition hover:bg-white/15 hover:text-white"
                  aria-label="Rewind 10 seconds"
                  title="Rewind 10s (Left Arrow)"
                >
                  <RotateCcw className="h-5 w-5" />
                  <span className="sr-only">-10s</span>
                </button>

                <button
                  type="button"
                  onClick={() => seekBy(10)}
                  className="relative flex h-9 w-9 items-center justify-center rounded-full text-neutral-200 transition hover:bg-white/15 hover:text-white"
                  aria-label="Forward 10 seconds"
                  title="Forward 10s (Right Arrow)"
                >
                  <RotateCw className="h-5 w-5" />
                  <span className="sr-only">+10s</span>
                </button>

                {/* Volume & Mute */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={toggleMute}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-200 transition hover:bg-white/15 hover:text-white"
                    aria-label={isMuted ? "Unmute (M)" : "Mute (M)"}
                    title={isMuted ? "Unmute (M)" : "Mute (M)"}
                  >
                    {isMuted || volume === 0 ? (
                      <VolumeX className="h-5 w-5" />
                    ) : (
                      <Volume2 className="h-5 w-5" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={isMuted ? 0 : volume}
                    onChange={(e) => handleVolumeChange(Number(e.target.value))}
                    aria-label="Volume"
                    className="hidden h-1 w-20 cursor-pointer accent-white sm:block"
                  />
                </div>

                {/* Prev / Next Episode */}
                <div className="hidden items-center gap-1 border-l border-white/15 pl-3 md:flex">
                  {prevEpisode && (
                    <Link
                      href={`/watch/player/${prevEpisode.videoId}`}
                      className="inline-flex items-center gap-1 rounded px-2 py-1.5 text-xs font-medium text-neutral-300 transition hover:bg-white/10 hover:text-white"
                      title={`Previous: ${prevEpisode.title}`}
                    >
                      <SkipBack className="h-4 w-4" /> Prev
                    </Link>
                  )}
                  {nextEpisode && (
                    <Link
                      href={`/watch/player/${nextEpisode.videoId}`}
                      className="inline-flex items-center gap-1 rounded px-2 py-1.5 text-xs font-medium text-neutral-200 transition hover:bg-white/10 hover:text-white"
                      title={`Next: ${nextEpisode.title}`}
                    >
                      Next <SkipForward className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Right Controls: Autoplay toggle, Captions, Speed, Fullscreen */}
              <div className="flex items-center gap-2 sm:gap-3">
                <label className="hidden cursor-pointer items-center gap-1.5 rounded px-2 py-1 text-xs text-neutral-300 hover:bg-white/10 sm:inline-flex">
                  <input
                    type="checkbox"
                    checked={settings.autoplayNext}
                    onChange={(e) =>
                      updateSettings({ autoplayNext: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-[#e50914]"
                  />
                  Autoplay Next
                </label>

                <button
                  type="button"
                  onClick={toggleCaptions}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                    captionsEnabled
                      ? "bg-white text-black"
                      : "text-neutral-200 hover:bg-white/15 hover:text-white"
                  }`}
                  aria-label="Toggle captions"
                  title="Captions"
                >
                  <Captions className="h-5 w-5" />
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setSpeedMenuOpen((v) => !v)}
                    className="rounded px-2.5 py-1.5 text-xs font-semibold text-neutral-200 transition hover:bg-white/15 hover:text-white"
                    aria-label="Playback speed"
                    aria-expanded={speedMenuOpen}
                  >
                    {playbackRate}x
                  </button>
                  {speedMenuOpen && (
                    <div className="absolute right-0 bottom-11 w-28 rounded border border-white/15 bg-[#1b1b1b] py-1 shadow-xl">
                      {SPEED_OPTIONS.map((rate) => (
                        <button
                          key={rate}
                          type="button"
                          onClick={() => handleSpeedChange(rate)}
                          className={`block w-full px-3 py-1.5 text-left text-xs transition hover:bg-white/10 ${
                            playbackRate === rate
                              ? "font-semibold text-white"
                              : "text-neutral-300"
                          }`}
                        >
                          {rate}x {rate === 1 ? "(Normal)" : ""}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-200 transition hover:bg-white/15 hover:text-white"
                  aria-label={
                    isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"
                  }
                  title={isFullscreen ? "Exit Fullscreen (F)" : "Fullscreen (F)"}
                >
                  {isFullscreen ? (
                    <Minimize className="h-5 w-5" />
                  ) : (
                    <Maximize className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide-over Episodes Drawer */}
      {episodeDrawerOpen && series && (
        <aside className="fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l border-white/15 bg-[#161616] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
            <div>
              <p className="text-xs text-neutral-400">Up Next in Series</p>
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
                  <img
                    src={ep.thumbnailFallback}
                    alt={ep.title}
                    className="aspect-video w-24 shrink-0 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-medium text-white">
                      {ep.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-neutral-400">
                      {current ? "Playing Now · " : ""}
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
