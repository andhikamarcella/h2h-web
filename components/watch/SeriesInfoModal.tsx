"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Captions,
  Play,
  Plus,
  Check,
  X,
  ArrowUpRight,
  Eye,
  Volume2,
  VolumeX,
  Sparkles,
  Shuffle,
} from "lucide-react";
import type { VideoHighlightMoment } from "@/lib/watch/highlights-server";
import { getWatchCastMember } from "@/lib/watch/cast";
import { triggerMobilePlayFullscreen } from "@/lib/watch/mobile-fullscreen";
import {
  ensureYouTubeIframeAPI,
  type YTPlayerInstance,
} from "@/lib/watch/yt-api";
import { SERIES_VIBES, type SeriesFunMoment } from "@/lib/watch/series-vibes";
import { HeartflixLogo } from "./HeartflixLogo";
import { NetflixRateButton, RatingScoreBadge } from "./NetflixRateButton";
import { useRatings } from "./RatingsContext";
import { useWatch } from "./WatchContext";
import { useNetflixCaptions } from "./useNetflixCaptions";
import {
  H2HVideoCornerBadge,
  NetflixQuickCaptionMenu,
  NetflixSubtitleOverlay,
} from "./NetflixSubtitleOverlay";
import {
  formatDurationVerbose,
  formatLastWatchedRelative,
  formatReleaseDate,
  formatRemainingTime,
  formatSecondsClock,
  getSeriesTotalSeconds,
} from "./watch-helpers";

interface FloatingBurst {
  id: number;
  emoji: string;
  xPct: number;
}

export function SeriesInfoModal() {
  const {
    infoModal,
    closeInfoModal,
    getSeries,
    getEpisode,
    isInMyList,
    toggleMyList,
    isWatched,
    toggleWatched,
    getProgressForVideo,
    openCastModal,
    settings,
    updateSettings,
    hydrated,
  } = useWatch();
  const { getAggregatedSummary } = useRatings();

  const [selectedCollection, setSelectedCollection] = useState<string>("all");
  const [activeMoment, setActiveMoment] = useState<SeriesFunMoment | null>(
    null,
  );
  const [liveHighlights, setLiveHighlights] = useState<VideoHighlightMoment[]>(
    [],
  );
  const [muted, setMuted] = useState(true);
  const [previewReady, setPreviewReady] = useState(false);
  const [previewCurrentTime, setPreviewCurrentTime] = useState(0);
  const [floatingBursts, setFloatingBursts] = useState<FloatingBurst[]>([]);

  const previewHostRef = useRef<HTMLDivElement | null>(null);
  const ytRef = useRef<YTPlayerInstance | null>(null);
  const burstSeqRef = useRef(0);

  useEffect(() => {
    if (!infoModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeInfoModal();
    };
    window.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [infoModal, closeInfoModal]);

  const series = infoModal ? getSeries(infoModal.seriesSlug) : undefined;
  const highlightedEpisode = infoModal?.episodeVideoId
    ? getEpisode(infoModal.episodeVideoId)
    : undefined;

  const seriesVibe = series ? SERIES_VIBES[series.slug] : undefined;

  // Reset selected funny moment & mute state when switching series, and fetch live YouTube comment moments
  useEffect(() => {
    const t = window.setTimeout(() => {
      setActiveMoment(null);
      setLiveHighlights([]);
      setMuted(true);
      setPreviewReady(false);
    }, 0);
    return () => window.clearTimeout(t);
  }, [infoModal?.seriesSlug, infoModal?.episodeVideoId]);

  const baseMomentVideoId =
    highlightedEpisode?.videoId ??
    series?.heroVideoId ??
    series?.episodes[0]?.videoId;

  useEffect(() => {
    if (!infoModal || !baseMomentVideoId) return;
    let cancelled = false;
    void fetch(`/api/watch/highlights?videoId=${encodeURIComponent(baseMomentVideoId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { moments?: VideoHighlightMoment[] } | null) => {
        if (cancelled) return;
        const list = Array.isArray(data?.moments) ? data.moments : [];
        setLiveHighlights(list);
      })
      .catch(() => {
        // Ignore live highlight error.
      });
    return () => {
      cancelled = true;
    };
  }, [infoModal, baseMomentVideoId]);

  const previewVideoId =
    activeMoment?.videoId ?? baseMomentVideoId;
  const previewStartSeconds = activeMoment?.startSeconds ?? 22;

  const modalCaptionsEnabled =
    hydrated && Boolean(infoModal) && settings.captionLang !== "off" && Boolean(previewVideoId);
  const {
    activeLines: modalCaptionLines,
    resolvedLang: modalResolvedLang,
    effectiveLang: modalEffectiveLang,
    syncPlayerCaptionEngine: syncModalCaptions,
  } = useNetflixCaptions({
    videoId: previewVideoId,
    captionLang: settings.captionLang || "auto",
    enabled: modalCaptionsEnabled,
    currentTimeSeconds: previewCurrentTime,
  });

  const syncModalCaptionsRef = useRef(syncModalCaptions);
  useEffect(() => {
    syncModalCaptionsRef.current = syncModalCaptions;
    if (previewReady && ytRef.current) {
      syncModalCaptions(ytRef.current);
    }
  }, [previewReady, syncModalCaptions]);

  useEffect(() => {
    if (!previewReady || !modalCaptionsEnabled) return;
    const poll = window.setInterval(() => {
      const player = ytRef.current;
      if (!player) return;
      try {
        setPreviewCurrentTime(player.getCurrentTime?.() ?? 0);
      } catch {
        // Ignore poll error.
      }
    }, 180);
    return () => window.clearInterval(poll);
  }, [previewReady, modalCaptionsEnabled, previewVideoId]);

  const [modalCaptionMenuOpen, setModalCaptionMenuOpen] = useState(false);

  const toggleModalCaptions = () => {
    setModalCaptionMenuOpen((v) => !v);
  };

  const handleModalCaptionSelect = (code: string) => {
    updateSettings({ captionLang: code });
    setModalCaptionMenuOpen(false);
  };

  const combinedMoments = useMemo<SeriesFunMoment[]>(() => {
    const curated = seriesVibe?.funMoments ?? [];
    const targetVid = baseMomentVideoId ?? "";
    const commentClips: SeriesFunMoment[] = liveHighlights
      .slice(0, 14)
      .map((hl) => ({
        videoId: targetVid,
        startSeconds: Math.max(2, hl.startSeconds - 2),
        emoji: hl.source === "comment" ? "💬" : "⏱️",
        label: `${hl.timestampLabel}`,
        quips: hl.quote,
      }));
    return [...curated, ...commentClips];
  }, [seriesVibe, baseMomentVideoId, liveHighlights]);

  const pickRandomMoment = () => {
    if (!series) return;
    const pool = combinedMoments;
    if (pool.length > 0 && (liveHighlights.length > 0 || Math.random() < 0.7)) {
      const candidates = pool.filter(
        (m) =>
          !activeMoment ||
          m.videoId !== activeMoment.videoId ||
          m.startSeconds !== activeMoment.startSeconds,
      );
      const chosen =
        (candidates.length > 0 ? candidates : pool)[
          Math.floor(Math.random() * (candidates.length > 0 ? candidates.length : pool.length))
        ];
      if (chosen) {
        setActiveMoment(chosen);
        return;
      }
    }
    // Fallback / surprise jump to a random episode in this series at a randomized scene
    const eps = series.episodes;
    if (eps.length > 0) {
      const ep = eps[Math.floor(Math.random() * eps.length)];
      const randSec = Math.max(15, Math.floor(Math.random() * Math.max(45, Math.min(ep.durationSeconds * 0.65, 900))));
      setActiveMoment({
        videoId: ep.videoId,
        startSeconds: randSec,
        emoji: "🎲",
        label: `${ep.episodeNumber !== undefined ? `EP.${ep.episodeNumber}` : "Clip"} @ ${formatSecondsClock(randSec)}`,
        quips: ep.title,
      });
    }
  };

  // Live auto-playing muted preview inside the Series Preview Modal banner
  useEffect(() => {
    if (!infoModal || !previewVideoId) return;
    let cancelled = false;
    const host = previewHostRef.current;
    if (!host) return;

    const resetTimer = window.setTimeout(() => setPreviewReady(false), 0);
    const node = document.createElement("div");
    node.className = "h-full w-full";
    host.replaceChildren(node);

    const origin =
      typeof window !== "undefined" ? window.location.origin : "";

    void ensureYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(node, {
          videoId: previewVideoId,
          width: "100%",
          height: "100%",
          playerVars: {
            autoplay: 1,
            mute: 1,
            controls: 0,
            rel: 0,
            playsinline: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            start: previewStartSeconds,
            enablejsapi: 1,
            cc_load_policy: 0,
            origin,
          },
          events: {
            onReady: (evt) => {
              if (cancelled) {
                evt.target.destroy();
                return;
              }
              ytRef.current = evt.target;
              if (muted) {
                evt.target.mute();
              } else {
                evt.target.unMute();
                evt.target.setVolume(70);
              }
              syncModalCaptionsRef.current(evt.target);
              evt.target.playVideo();
            },
            onApiChange: (evt) => {
              syncModalCaptionsRef.current(evt.target);
            },
            onStateChange: (evt) => {
              if (evt.data === 1) {
                syncModalCaptionsRef.current(evt.target);
                window.setTimeout(() => {
                  if (!cancelled) setPreviewReady(true);
                }, 420);
              }
            },
          },
        });
        ytRef.current = player;
      })
      .catch(() => {
        setPreviewReady(false);
      });

    return () => {
      cancelled = true;
      window.clearTimeout(resetTimer);
      if (ytRef.current) {
        try {
          ytRef.current.destroy();
        } catch {
          // Ignore destroy error.
        }
        ytRef.current = null;
      }
      host.replaceChildren();
    };
    // Intentionally keyed on videoId & startSeconds; mute state updates directly via player ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [infoModal?.seriesSlug, previewVideoId, previewStartSeconds]);

  const collections = useMemo(() => {
    if (!series) return [];
    const set = new Set<string>();
    for (const ep of series.episodes) {
      if (ep.collection) set.add(ep.collection);
    }
    return Array.from(set);
  }, [series]);

  const activeCollection =
    selectedCollection !== "all" && collections.includes(selectedCollection)
      ? selectedCollection
      : "all";

  const visibleEpisodes = useMemo(() => {
    if (!series) return [];
    if (activeCollection === "all") return series.episodes;
    return series.episodes.filter((ep) => ep.collection === activeCollection);
  }, [series, activeCollection]);

  if (!infoModal || !series) return null;

  const heroEp = highlightedEpisode ?? series.episodes[0];
  const savedSeries = isInMyList("series", series.slug);
  const totalSeriesRuntime = formatDurationVerbose(
    getSeriesTotalSeconds(series.episodes),
  );

  const resumeCandidate = series.episodes
    .map((ep) => ({ ep, progress: getProgressForVideo(ep.videoId) }))
    .filter((entry) => entry.progress !== undefined)
    .sort(
      (a, b) => (b.progress?.updatedAt ?? 0) - (a.progress?.updatedAt ?? 0),
    )[0];

  const primaryPlayEpisode =
    (activeMoment
      ? getEpisode(activeMoment.videoId)
      : undefined) ??
    highlightedEpisode ??
    resumeCandidate?.ep ??
    series.episodes[0];
  const primaryProgress = primaryPlayEpisode
    ? getProgressForVideo(primaryPlayEpisode.videoId)
    : undefined;

  const toggleBannerMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !muted;
    setMuted(nextMuted);
    const player = ytRef.current;
    if (!player) return;
    try {
      if (nextMuted) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(75);
      }
    } catch {
      // Ignore mute error.
    }
  };

  const triggerCuteReaction = (emoji: string) => {
    const id = ++burstSeqRef.current;
    const xPct = 62 + ((id * 11) % 28);
    setFloatingBursts((prev) => [...prev.slice(-6), { id, emoji, xPct }]);
    window.setTimeout(() => {
      setFloatingBursts((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/85 px-3 py-4 sm:px-6 sm:py-10"
      onClick={closeInfoModal}
      role="dialog"
      aria-modal="true"
      aria-label={`${series.title} preview`}
    >
      <div
        className="heartflix-pop-in relative w-full max-w-4xl overflow-hidden rounded-lg bg-[#181818] text-neutral-100 shadow-2xl ring-1 ring-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Live Interactive Video Preview Banner */}
        <div className="relative aspect-video max-h-[430px] w-full overflow-hidden bg-black">
          <img
            src={`https://i.ytimg.com/vi/${previewVideoId ?? heroEp?.videoId ?? series.heroVideoId}/maxresdefault.jpg`}
            onError={(e) => {
              const target = e.currentTarget;
              const fallback = `https://i.ytimg.com/vi/${previewVideoId ?? heroEp?.videoId ?? series.heroVideoId}/hqdefault.jpg`;
              if (target.src !== fallback) target.src = fallback;
            }}
            alt={series.title}
            className="h-full w-full object-cover"
          />

          <div
            ref={previewHostRef}
            className={`pointer-events-none absolute inset-0 h-full w-full scale-[1.02] transition-opacity duration-500 ${
              previewReady ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          />

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181818] via-[#181818]/45 to-black/25" />

          {/* Floating Cute Emoji Reaction Bursts */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {floatingBursts.map((b) => (
              <span
                key={b.id}
                style={{ left: `${b.xPct}%`, bottom: "26%" }}
                className="hf-float-reaction absolute text-2xl sm:text-3xl"
              >
                {b.emoji}
              </span>
            ))}
          </div>

          {/* Close Button (Large Touch Target) */}
          <H2HVideoCornerBadge compact className="top-3 right-16 sm:top-4 sm:right-20" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              closeInfoModal();
            }}
            className="absolute top-3 right-3 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-black/80 text-white ring-1 ring-white/30 backdrop-blur-sm touch-manipulation transition hover:bg-white hover:text-black active:scale-90 sm:top-4 sm:right-4"
            aria-label="Close series preview"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Top-Left Live Preview & Mood Indicator */}
          <div className="absolute top-3 left-4 z-30 flex flex-wrap items-center gap-2 sm:top-4 sm:left-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white uppercase backdrop-blur-xs">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  previewReady ? "animate-pulse bg-[#e50914]" : "bg-neutral-400"
                }`}
              />
              {previewReady ? "Preview" : "Trailer"}
            </span>
            {seriesVibe && (
              <span className="hidden items-center gap-1 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-neutral-100 backdrop-blur-xs sm:inline-flex">
                <Sparkles className="h-3 w-3 text-[#e50914]" />
                {seriesVibe.moodPill}
              </span>
            )}
          </div>

          {previewReady && modalCaptionsEnabled && (
            <NetflixSubtitleOverlay
              lines={modalCaptionLines}
              size="small"
              className="absolute inset-x-4 bottom-36 z-[25] sm:bottom-44"
            />
          )}

          {/* CC & Mute Toggles inside Banner */}
          <div className="absolute right-4 bottom-5 z-30 flex items-center gap-2 sm:right-8 sm:bottom-8">
            <div className="relative">
              <button
                type="button"
                onClick={toggleModalCaptions}
                className={`flex h-10 cursor-pointer items-center justify-center gap-1 rounded-full border px-2.5 text-[11px] font-bold uppercase backdrop-blur-xs touch-manipulation transition active:scale-90 ${
                  modalCaptionsEnabled
                    ? "border-white bg-white text-black hover:bg-neutral-200"
                    : "border-white/45 bg-black/70 text-white hover:border-white hover:bg-black"
                }`}
                aria-label="Choose preview subtitle language"
                aria-expanded={modalCaptionMenuOpen}
                title="Subtitle Language"
              >
                <Captions className="h-4 w-4" />
                <span>
                  {modalCaptionsEnabled
                    ? (modalResolvedLang || modalEffectiveLang)
                    : "CC"}
                </span>
              </button>
              {modalCaptionMenuOpen && (
                <NetflixQuickCaptionMenu
                  value={settings.captionLang || "auto"}
                  effectiveLang={modalEffectiveLang}
                  onSelect={handleModalCaptionSelect}
                  className="absolute right-0 bottom-12"
                />
              )}
            </div>
            <button
              type="button"
              onClick={toggleBannerMute}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/45 bg-black/70 text-white backdrop-blur-xs touch-manipulation transition hover:border-white hover:bg-black active:scale-90"
              aria-label={muted ? "Unmute series preview" : "Mute series preview"}
              title={muted ? "Unmute preview" : "Mute preview"}
            >
              {muted ? (
                <VolumeX className="h-4 w-4" />
              ) : (
                <Volume2 className="h-4 w-4" />
              )}
            </button>
          </div>

          {/* Series Title + Primary CTA */}
          <div className="absolute right-16 bottom-4 left-4 z-20 sm:right-24 sm:bottom-8 sm:left-10">
            <div className="flex items-center gap-2">
              <HeartflixLogo className="h-3.5 w-auto" />
              <span className="text-[11px] font-bold tracking-[0.2em] text-neutral-300 uppercase">
                · {series.category}
              </span>
            </div>
            <h2 className="heartflix-display mt-1 text-2xl text-white drop-shadow sm:text-5xl">
              {series.title}
            </h2>
            {series.nativeTitle && (
              <p className="mt-0.5 text-xs font-medium text-neutral-300 sm:text-sm">
                {series.nativeTitle}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2 sm:mt-4 sm:gap-3">
              {primaryPlayEpisode && (
                <Link
                  href={`/watch/player/${primaryPlayEpisode.videoId}${
                    activeMoment ? `?t=${activeMoment.startSeconds}` : ""
                  }`}
                  onClick={() => {
                    triggerMobilePlayFullscreen();
                    closeInfoModal();
                  }}
                  className="inline-flex items-center gap-2 rounded bg-white px-4 py-2 text-xs font-bold text-black transition hover:bg-neutral-200 active:scale-95 sm:px-5 sm:py-2.5 sm:text-sm"
                >
                  <Play className="h-4 w-4 fill-black" />
                  {activeMoment
                    ? `Watch Clip`
                    : primaryProgress
                      ? "Resume"
                      : "Play"}
                  {primaryPlayEpisode.episodeNumber !== undefined
                    ? ` EP.${primaryPlayEpisode.episodeNumber}`
                    : ""}
                </Link>
              )}

              <button
                type="button"
                onClick={() => toggleMyList("series", series.slug)}
                className="inline-flex items-center gap-1.5 rounded border border-white/35 bg-black/50 px-3.5 py-2 text-xs font-medium text-white transition hover:border-white hover:bg-white/15 active:scale-95 sm:px-4 sm:py-2.5 sm:text-sm"
              >
                {savedSeries ? (
                  <>
                    <Check className="h-4 w-4" /> In My List
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> My List
                  </>
                )}
              </button>

              <NetflixRateButton
                targetKey={`series:${series.slug}`}
                variant="circle"
                sizeClassName="h-9 w-9 sm:h-10 sm:w-10"
                align="left"
              />

              <RatingScoreBadge
                summary={getAggregatedSummary(
                  `series:${series.slug}`,
                  series.episodes.map((ep) => `video:${ep.videoId}`),
                )}
              />

              <Link
                href={`/watch/series/${series.slug}`}
                onClick={closeInfoModal}
                className="hidden items-center gap-1.5 rounded border border-white/20 bg-black/45 px-4 py-2.5 text-sm font-medium text-neutral-200 transition hover:border-white/50 hover:text-white sm:inline-flex"
              >
                Full Series
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Fun Preview Clips + Live YouTube Comment Timestamps + Random Pick */}
        {(seriesVibe || combinedMoments.length > 0) && (
          <div className="border-b border-white/10 bg-[#141414]/80 px-4 py-3.5 sm:px-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[11px] font-bold tracking-wider text-[#e50914] uppercase">
                    Highlights ({combinedMoments.length})
                  </p>
                  <button
                    type="button"
                    onClick={pickRandomMoment}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-white transition hover:bg-[#e50914] active:scale-95"
                    aria-label="Pick another highlight"
                  >
                    <Shuffle className="h-2.5 w-2.5" />
                    Shuffle
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {combinedMoments.map((moment, idx) => {
                    const isActive =
                      activeMoment?.videoId === moment.videoId &&
                      activeMoment?.label === moment.label &&
                      activeMoment?.startSeconds === moment.startSeconds;
                    return (
                      <button
                        key={`${moment.videoId}-${moment.startSeconds}-${idx}`}
                        type="button"
                        onClick={() => setActiveMoment(moment)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold touch-manipulation transition active:scale-95 ${
                          isActive
                            ? "border-white bg-white text-black"
                            : "border-white/20 bg-white/5 text-neutral-200 hover:border-white/45 hover:bg-white/15"
                        }`}
                      >
                        <span>{moment.emoji}</span>
                        <span>{moment.label}</span>
                      </button>
                    );
                  })}
                </div>
                {activeMoment ? (
                  <p className="mt-1.5 text-xs text-neutral-300">
                    {activeMoment.emoji} {activeMoment.quips}
                  </p>
                ) : seriesVibe ? (
                  <p className="mt-1.5 text-xs italic text-neutral-400">
                    “{seriesVibe.funnyHook}”
                  </p>
                ) : null}
              </div>

              {/* Cute Tap Reactions */}
              {seriesVibe && (
              <div className="flex shrink-0 items-center gap-1.5 self-start sm:self-center">
                {seriesVibe.cuteReactions.map((rx) => (
                  <button
                    key={rx.label}
                    type="button"
                    onClick={() => triggerCuteReaction(rx.emoji)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-semibold text-neutral-200 touch-manipulation transition hover:border-white/40 hover:bg-white/15 active:scale-90"
                    title={`React ${rx.label}`}
                  >
                    <span>{rx.emoji}</span>
                    <span>{rx.label}</span>
                  </button>
                ))}
              </div>
              )}
            </div>
          </div>
        )}

        {/* Netflix Two-Column Metadata Grid */}
        <div className="px-4 pt-4 pb-6 sm:px-10">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-3 md:col-span-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-neutral-300">
                <span className="font-semibold text-white">
                  {series.releaseYear}
                </span>
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {series.maturityRating}
                </span>
                <span>{series.episodes.length} Episodes</span>
                <span>·</span>
                <span>{totalSeriesRuntime}</span>
                <span className="rounded border border-white/25 px-1.5 py-0.5 text-[10px] text-neutral-200">
                  {series.qualityTag}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-neutral-200">
                {highlightedEpisode?.description || series.description}
              </p>
              <Link
                href={`/watch/series/${series.slug}`}
                onClick={closeInfoModal}
                className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-300 hover:text-white sm:hidden"
              >
                Open Full Series Page <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5 text-xs text-neutral-400">
              <div>
                <span className="text-neutral-500">Cast: </span>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {series.cast.map((name) => {
                    const cast = getWatchCastMember(name);
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => openCastModal(name)}
                        className="inline-flex items-center gap-1 rounded-xs bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-neutral-100 transition hover:bg-white/25 hover:text-white active:scale-95"
                      >
                        {cast?.emoji && <span>{cast.emoji}</span>}
                        <span>{name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <p>
                <span className="text-neutral-500">Genres: </span>
                <span className="text-neutral-200">
                  {series.genres.join(", ")}
                </span>
              </p>
              <p>
                <span className="text-neutral-500">Audio &amp; Subtitles: </span>
                <span className="text-neutral-200">
                  {series.audioSubtitleInfo}
                </span>
              </p>
            </div>
          </div>

          {/* Episode List Header */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h3 className="text-lg font-semibold text-white">Episodes</h3>
            {collections.length > 1 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCollection("all")}
                  className={`rounded-sm px-3 py-1 text-xs font-medium transition ${
                    activeCollection === "all"
                      ? "bg-white text-black"
                      : "bg-white/10 text-neutral-300 hover:bg-white/20"
                  }`}
                >
                  All ({series.episodes.length})
                </button>
                {collections.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setSelectedCollection(col)}
                    className={`rounded-sm px-3 py-1 text-xs font-medium transition ${
                      activeCollection === col
                        ? "bg-white text-black"
                        : "bg-white/10 text-neutral-300 hover:bg-white/20"
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Episodes Rows */}
          <div className="mt-3 max-h-[380px] divide-y divide-white/10 overflow-y-auto pr-1">
            {visibleEpisodes.map((ep, idx) => {
              const epProgress = getProgressForVideo(ep.videoId);
              const done = isWatched(ep.videoId);
              const progressPct =
                epProgress && epProgress.durationSeconds > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (epProgress.currentTime / epProgress.durationSeconds) *
                          100,
                      ),
                    )
                  : 0;
              const dateLabel = formatReleaseDate(ep.publishedAt);
              const isHighlighted = highlightedEpisode?.videoId === ep.videoId;

              return (
                <div
                  key={ep.videoId}
                  className={`group flex flex-col gap-3 rounded-md p-3 transition sm:flex-row sm:items-center ${
                    isHighlighted
                      ? "bg-white/10 ring-1 ring-white/25"
                      : "hover:bg-white/5"
                  }`}
                >
                  <span className="hidden w-7 shrink-0 text-center text-sm font-semibold text-neutral-400 tabular-nums sm:block">
                    {ep.episodeNumber !== undefined ? ep.episodeNumber : idx + 1}
                  </span>

                  <Link
                    href={`/watch/player/${ep.videoId}`}
                    onClick={() => {
                      triggerMobilePlayFullscreen();
                      closeInfoModal();
                    }}
                    className="relative aspect-video w-full shrink-0 overflow-hidden rounded bg-black sm:w-36"
                  >
                    <img
                      src={ep.thumbnailFallback}
                      alt={ep.title}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
                      <Play className="h-6 w-6 fill-white text-white" />
                    </span>
                    {progressPct > 0 && (
                      <span className="absolute inset-x-0 bottom-0 h-1 bg-white/25">
                        <span
                          className="block h-full bg-[#e50914]"
                          style={{ width: `${progressPct}%` }}
                        />
                      </span>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/watch/player/${ep.videoId}`}
                        onClick={() => {
                          triggerMobilePlayFullscreen();
                          closeInfoModal();
                        }}
                        className="line-clamp-2 text-sm font-medium text-white hover:underline"
                      >
                        {ep.title}
                      </Link>
                      <span className="shrink-0 text-xs text-neutral-400 tabular-nums">
                        {ep.duration}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                      {ep.collection && <span>{ep.collection}</span>}
                      {dateLabel && <span>· {dateLabel}</span>}
                      {epProgress && (
                        <span className="font-medium text-neutral-200">
                          · Paused at {formatSecondsClock(epProgress.currentTime)}{" "}
                          ({formatRemainingTime(epProgress.currentTime, epProgress.durationSeconds)},{" "}
                          {formatLastWatchedRelative(epProgress.updatedAt)})
                        </span>
                      )}
                      {!epProgress && done && (
                        <span className="font-medium text-emerald-300">
                          · Watched
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleWatched(ep.videoId)}
                        className="ml-auto inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] text-neutral-400 hover:bg-white/10 hover:text-white"
                      >
                        <Eye className="h-3 w-3" />
                        {done ? "Watched" : "Mark watched"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
