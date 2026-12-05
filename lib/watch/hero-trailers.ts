import type { SeriesSlug, WatchEpisode, WatchSeries } from "./catalog";

export interface HeroTrailerCut {
  videoId: string;
  startSeconds: number;
  label: string;
  durationMs: number;
  isLatest?: boolean;
}

export interface HeroSeriesReel {
  seriesSlug: SeriesSlug;
  starterVideoIds: string[];
  matchBadge: string;
  cuts: HeroTrailerCut[];
}

const MATCH_BADGES: Record<SeriesSlug, string> = {
  "two-three-h2h": "99% Match · Variety Hit",
  "s2cret-diary": "98% Match · Travel Reality",
  "crunchy-hearts": "97% Match · Unit Fun",
  bh2nd: "99% Match · Docu-Behind",
  "solo-unit-vlogs": "98% Match · Member Cam",
  "hearts-chase": "99% Match · Original Series",
  "stages-specials": "99% Match · Stages & MVs",
};

const PREFERRED_STARTERS: Record<SeriesSlug, string[]> = {
  "two-three-h2h": ["pw83vg3mW-4", "E9aYK1-8m04", "Dl23K3PGiI4"],
  "s2cret-diary": ["kmg3SEosPAs", "R6Wz7CSLxTc"],
  "crunchy-hearts": ["iHNHdNlSWxA", "yKsGhsb97u4", "gP1M5Rekf-8"],
  bh2nd: ["uyHkwnkTVwU", "F-qx8VX25Wk", "kimbXiJZSzc"],
  "solo-unit-vlogs": ["7bkcfXCRLrY", "E4eggaqtjr8", "O130JxSAJcE"],
  "hearts-chase": ["Ay7nG31ayEM", "40gbowq0sD4", "Kj89aHCOcCg"],
  "stages-specials": ["XKo65ZqapTU", "EwZosfbK5Ec", "lu9GinsuyUQ"],
};

export const HERO_SERIES_REELS: HeroSeriesReel[] = [
  {
    seriesSlug: "two-three-h2h",
    starterVideoIds: PREFERRED_STARTERS["two-three-h2h"],
    matchBadge: MATCH_BADGES["two-three-h2h"],
    cuts: [
      {
        videoId: "pw83vg3mW-4",
        startSeconds: 52,
        label: "NEW · EP.9 Classroom Mochi Chaos",
        durationMs: 88000,
        isLatest: true,
      },
      {
        videoId: "E9aYK1-8m04",
        startSeconds: 32,
        label: "EP.1 · Overnight Trip Surprise",
        durationMs: 76000,
      },
      {
        videoId: "J3jGBOMU7oU",
        startSeconds: 210,
        label: "EP.4 · Superpower Name-Tag Race",
        durationMs: 76000,
      },
      {
        videoId: "Dl23K3PGiI4",
        startSeconds: 185,
        label: "EP.8 · Classroom Snack Raid",
        durationMs: 76000,
      },
    ],
  },
  {
    seriesSlug: "stages-specials",
    starterVideoIds: PREFERRED_STARTERS["stages-specials"],
    matchBadge: MATCH_BADGES["stages-specials"],
    cuts: [
      {
        videoId: "XKo65ZqapTU",
        startSeconds: 45,
        label: "2026 MAMA Performance Practice",
        durationMs: 88000,
        isLatest: true,
      },
      {
        videoId: "EwZosfbK5Ec",
        startSeconds: 90,
        label: "XOXO, GOS2IP GIRL Special",
        durationMs: 76000,
      },
      {
        videoId: "lu9GinsuyUQ",
        startSeconds: 35,
        label: "Next Chapter Official MV",
        durationMs: 76000,
      },
      {
        videoId: "7HgHpGrUJB8",
        startSeconds: 50,
        label: "2026 MMA Dance Break",
        durationMs: 76000,
      },
    ],
  },
  {
    seriesSlug: "s2cret-diary",
    starterVideoIds: PREFERRED_STARTERS["s2cret-diary"],
    matchBadge: MATCH_BADGES["s2cret-diary"],
    cuts: [
      {
        videoId: "R6Wz7CSLxTc",
        startSeconds: 26,
        label: "EP.1 · First Jeju Getaway",
        durationMs: 88000,
      },
      {
        videoId: "DKV6oCq0aac",
        startSeconds: 140,
        label: "EP.2 · Night Sea Roommate Draft",
        durationMs: 76000,
      },
      {
        videoId: "Xr1rwMKLe7A",
        startSeconds: 165,
        label: "EP.7 · Tokyo Pokémon Haul",
        durationMs: 76000,
      },
      {
        videoId: "kmg3SEosPAs",
        startSeconds: 220,
        label: "EP.11 · Hong Kong Ferris Lights",
        durationMs: 76000,
      },
    ],
  },
  {
    seriesSlug: "crunchy-hearts",
    starterVideoIds: PREFERRED_STARTERS["crunchy-hearts"],
    matchBadge: MATCH_BADGES["crunchy-hearts"],
    cuts: [
      {
        videoId: "iHNHdNlSWxA",
        startSeconds: 24,
        label: "EP.1 · The Chase Commentary",
        durationMs: 88000,
      },
      {
        videoId: "p6usOMIf8zg",
        startSeconds: 95,
        label: "EP.3 · Carmen Bali Food Tour",
        durationMs: 76000,
      },
      {
        videoId: "chGbnVaOtU4",
        startSeconds: 120,
        label: "EP.5 · Slime & Squishy ASMR",
        durationMs: 76000,
      },
      {
        videoId: "yKsGhsb97u4",
        startSeconds: 180,
        label: "Special · Konbini Bowling Bet",
        durationMs: 76000,
      },
    ],
  },
  {
    seriesSlug: "bh2nd",
    starterVideoIds: PREFERRED_STARTERS.bh2nd,
    matchBadge: MATCH_BADGES.bh2nd,
    cuts: [
      {
        videoId: "uyHkwnkTVwU",
        startSeconds: 130,
        label: "NEW · Jakarta & T-POP Diary",
        durationMs: 88000,
        isLatest: true,
      },
      {
        videoId: "F-qx8VX25Wk",
        startSeconds: 30,
        label: "Debut Showcase Backstage",
        durationMs: 76000,
      },
      {
        videoId: "yRwImzwPuuA",
        startSeconds: 140,
        label: "Next Chapter MV Behind",
        durationMs: 76000,
      },
      {
        videoId: "NIVIoNmurJs",
        startSeconds: 150,
        label: "ICONIC HEART Japan Promo",
        durationMs: 76000,
      },
    ],
  },
  {
    seriesSlug: "solo-unit-vlogs",
    starterVideoIds: PREFERRED_STARTERS["solo-unit-vlogs"],
    matchBadge: MATCH_BADGES["solo-unit-vlogs"],
    cuts: [
      {
        videoId: "7bkcfXCRLrY",
        startSeconds: 95,
        label: "NEW · Ye-on Jeju Trip With Mom",
        durationMs: 88000,
        isLatest: true,
      },
      {
        videoId: "E4eggaqtjr8",
        startSeconds: 28,
        label: "Carmen · I'm A Bali Girl Vlog",
        durationMs: 76000,
      },
      {
        videoId: "O130JxSAJcE",
        startSeconds: 110,
        label: "Jiwoo · Berry Very Me in Guam",
        durationMs: 76000,
      },
      {
        videoId: "QkglQRtsXCE",
        startSeconds: 120,
        label: "Juun · Jeju & Gangwon Food Vlog",
        durationMs: 76000,
      },
    ],
  },
  {
    seriesSlug: "hearts-chase",
    starterVideoIds: PREFERRED_STARTERS["hearts-chase"],
    matchBadge: MATCH_BADGES["hearts-chase"],
    cuts: [
      {
        videoId: "Ay7nG31ayEM",
        startSeconds: 30,
        label: "EP.1 · Hearts Museum Grand Opening",
        durationMs: 88000,
      },
      {
        videoId: "40gbowq0sD4",
        startSeconds: 120,
        label: "EP.2 · Music Quiz & Painting",
        durationMs: 76000,
      },
      {
        videoId: "cUf-j5Nv_IM",
        startSeconds: 165,
        label: "EP.5 · Everland Spring Picnic",
        durationMs: 76000,
      },
      {
        videoId: "sPlnx4uPHus",
        startSeconds: 190,
        label: "EP.17 · Running Dead Survival",
        durationMs: 76000,
      },
    ],
  },
];

function shuffleArray<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/** Netflix-length preview duration: 60-95s so viewers enjoy the full exciting scene */
export function computeNetflixPreviewDurationMs(
  durationSeconds?: number,
  startSeconds = 0,
): number {
  if (!durationSeconds || durationSeconds <= 0) return 85_000;
  const remainingMs = Math.max(0, (durationSeconds - startSeconds) * 1000);
  if (remainingMs < 40_000) return Math.max(25_000, remainingMs);
  return Math.min(95_000, Math.max(55_000, remainingMs));
}

export function pickRandomPreviewStart(
  durationSeconds: number,
  savedSeconds?: number,
): number {
  if (typeof savedSeconds === "number" && savedSeconds > 5) {
    return Math.floor(savedSeconds);
  }
  if (!durationSeconds || durationSeconds <= 35) {
    return 8;
  }
  const minStart = Math.min(28, Math.max(12, Math.floor(durationSeconds * 0.12)));
  const maxStart = Math.max(
    minStart + 12,
    Math.min(durationSeconds - 55, Math.floor(durationSeconds * 0.68)),
  );
  return minStart + Math.floor(Math.random() * (maxStart - minStart + 1));
}

function formatCutLabel(ep: WatchEpisode, isLatest = false): string {
  const cleanTitle = ep.title
    .replace(/✦.*?✦/g, "")
    .replace(/\|.*$/g, "")
    .trim();
  const shortTitle =
    cleanTitle.length > 34 ? `${cleanTitle.slice(0, 34).trim()}…` : cleanTitle;
  const prefix = isLatest
    ? "NEW · "
    : ep.episodeNumber !== undefined
      ? `EP.${ep.episodeNumber} · `
      : "";
  return `${prefix}${shortTitle || ep.seriesTitle}`;
}

/**
 * Generates genuinely randomized, non-repeating preview cuts across ALL live episodes
 * of every series (prioritizing brand-new uploads + unseen episodes + randomized mid-episode scenes).
 */
export function buildDynamicHeroReels(
  seriesList: WatchSeries[],
  excludeFirstSlug?: string | null,
  recentVideoIds: string[] = [],
  priorityNewIds: string[] = [],
): HeroSeriesReel[] {
  const recentSet = new Set(recentVideoIds);
  const prioritySet = new Set(priorityNewIds);

  const builtReels: HeroSeriesReel[] = seriesList.map((s) => {
    const eps = s.episodes;
    const unseen = eps.filter((ep) => !recentSet.has(ep.videoId));
    const pool = unseen.length >= 4 ? unseen : eps;

    // Prioritize latest live uploads or newest episode in series, then randomize rest
    const latestCandidates = pool.filter(
      (ep) =>
        prioritySet.has(ep.videoId) ||
        ep.videoId === s.heroVideoId ||
        (ep.publishedAt && Date.now() - Date.parse(ep.publishedAt) < 14 * 86400000),
    );
    const chosen: WatchEpisode[] = [];
    const seenIds = new Set<string>();

    for (const candidate of shuffleArray(latestCandidates).slice(0, 3)) {
      if (!seenIds.has(candidate.videoId)) {
        seenIds.add(candidate.videoId);
        chosen.push(candidate);
      }
    }

    for (const candidate of shuffleArray(pool)) {
      if (chosen.length >= 10) break;
      if (!seenIds.has(candidate.videoId)) {
        seenIds.add(candidate.videoId);
        chosen.push(candidate);
      }
    }

    const cuts: HeroTrailerCut[] = chosen.map((ep, idx) => {
      const isLatest =
        prioritySet.has(ep.videoId) ||
        Boolean(
          ep.publishedAt &&
            Date.now() - Date.parse(ep.publishedAt) < 10 * 86400000,
        );
      const startSec = pickRandomPreviewStart(ep.durationSeconds);
      return {
        videoId: ep.videoId,
        startSeconds: startSec,
        label: formatCutLabel(ep, isLatest),
        durationMs:
          idx === 0
            ? computeNetflixPreviewDurationMs(ep.durationSeconds, startSec)
            : Math.min(75_000, computeNetflixPreviewDurationMs(ep.durationSeconds, startSec)),
        isLatest,
      };
    });

    const starters = Array.from(
      new Set([
        ...(s.heroVideoId ? [s.heroVideoId] : []),
        ...(PREFERRED_STARTERS[s.slug] ?? []),
        ...(eps[0] ? [eps[0].videoId] : []),
      ]),
    );

    return {
      seriesSlug: s.slug,
      starterVideoIds: starters,
      matchBadge: MATCH_BADGES[s.slug] ?? "98% Match · Official Series",
      cuts,
    };
  });

  const shuffledReels = shuffleArray(builtReels);

  // Rotate away from the previous hero slug AND avoid repeating Hearts Chase on entry
  const preferredIdx = shuffledReels.findIndex(
    (reel) =>
      reel.seriesSlug !== excludeFirstSlug &&
      reel.seriesSlug !== "hearts-chase",
  );
  if (preferredIdx > 0) {
    const [picked] = shuffledReels.splice(preferredIdx, 1);
    shuffledReels.unshift(picked);
  } else if (
    shuffledReels[0]?.seriesSlug === excludeFirstSlug &&
    shuffledReels.length > 1
  ) {
    [shuffledReels[0], shuffledReels[1]] = [shuffledReels[1], shuffledReels[0]];
  }

  return shuffledReels;
}

export function pickStarterVideoId(reel: HeroSeriesReel): string {
  // Rotate dynamically between latest spotlight, EP.1, and active cut
  const pool = Array.from(
    new Set([
      ...reel.cuts.slice(0, 2).map((c) => c.videoId),
      ...reel.starterVideoIds,
    ]),
  );
  if (pool.length === 0) return "pw83vg3mW-4";
  return pool[Math.floor(Math.random() * pool.length)];
}
