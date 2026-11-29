import type { SeriesSlug } from "./catalog";

export interface HeroTrailerCut {
  videoId: string;
  startSeconds: number;
  label: string;
  durationMs: number;
}

export interface HeroSeriesReel {
  seriesSlug: SeriesSlug;
  /** Mostly Episode 1 / flagship starters across series */
  starterVideoIds: string[];
  matchBadge: string;
  cuts: HeroTrailerCut[];
}

export const HERO_SERIES_REELS: HeroSeriesReel[] = [
  {
    seriesSlug: "two-three-h2h",
    starterVideoIds: ["E9aYK1-8m04", "VWUfiEFptYY"],
    matchBadge: "99% Match · Variety Hit",
    cuts: [
      {
        videoId: "E9aYK1-8m04",
        startSeconds: 32,
        label: "EP.1 · Overnight Trip Surprise",
        durationMs: 6200,
      },
      {
        videoId: "M3bXQeTZOmI",
        startSeconds: 145,
        label: "EP.2 · 2AM Karaoke Madness",
        durationMs: 6000,
      },
      {
        videoId: "J3jGBOMU7oU",
        startSeconds: 210,
        label: "EP.4 · Superpower Name-Tag Race",
        durationMs: 6000,
      },
      {
        videoId: "Dl23K3PGiI4",
        startSeconds: 185,
        label: "EP.8 · Classroom Snack Chaos",
        durationMs: 6000,
      },
    ],
  },
  {
    seriesSlug: "s2cret-diary",
    starterVideoIds: ["R6Wz7CSLxTc"],
    matchBadge: "98% Match · Travel Reality",
    cuts: [
      {
        videoId: "R6Wz7CSLxTc",
        startSeconds: 26,
        label: "EP.1 · First Jeju Getaway",
        durationMs: 6200,
      },
      {
        videoId: "DKV6oCq0aac",
        startSeconds: 140,
        label: "EP.2 · Night Sea Roommate Draft",
        durationMs: 6000,
      },
      {
        videoId: "Xr1rwMKLe7A",
        startSeconds: 165,
        label: "EP.7 · Tokyo Pokémon Haul",
        durationMs: 6000,
      },
      {
        videoId: "kmg3SEosPAs",
        startSeconds: 220,
        label: "EP.11 · Hong Kong Ferris Lights",
        durationMs: 6000,
      },
    ],
  },
  {
    seriesSlug: "crunchy-hearts",
    starterVideoIds: ["iHNHdNlSWxA", "gP1M5Rekf-8"],
    matchBadge: "97% Match · Unit Fun",
    cuts: [
      {
        videoId: "iHNHdNlSWxA",
        startSeconds: 24,
        label: "EP.1 · The Chase Commentary",
        durationMs: 6200,
      },
      {
        videoId: "p6usOMIf8zg",
        startSeconds: 95,
        label: "EP.3 · Carmen Bali Food Tour",
        durationMs: 6000,
      },
      {
        videoId: "chGbnVaOtU4",
        startSeconds: 120,
        label: "EP.5 · Slime & Squishy ASMR",
        durationMs: 6000,
      },
      {
        videoId: "yKsGhsb97u4",
        startSeconds: 180,
        label: "Special · Konbini Bowling Bet",
        durationMs: 6000,
      },
    ],
  },
  {
    seriesSlug: "bh2nd",
    starterVideoIds: ["F-qx8VX25Wk", "uyHkwnkTVwU"],
    matchBadge: "99% Match · Docu-Behind",
    cuts: [
      {
        videoId: "F-qx8VX25Wk",
        startSeconds: 30,
        label: "Debut Showcase Backstage",
        durationMs: 6200,
      },
      {
        videoId: "0TowNuWl3Ck",
        startSeconds: 85,
        label: "Debut Trailer Behind",
        durationMs: 6000,
      },
      {
        videoId: "uyHkwnkTVwU",
        startSeconds: 130,
        label: "Jakarta & T-POP Diary",
        durationMs: 6000,
      },
      {
        videoId: "NIVIoNmurJs",
        startSeconds: 150,
        label: "ICONIC HEART Japan Promo",
        durationMs: 6000,
      },
    ],
  },
  {
    seriesSlug: "solo-unit-vlogs",
    starterVideoIds: ["E4eggaqtjr8", "O130JxSAJcE", "7bkcfXCRLrY"],
    matchBadge: "98% Match · Member Cam",
    cuts: [
      {
        videoId: "E4eggaqtjr8",
        startSeconds: 28,
        label: "Carmen · I'm A Bali Girl Vlog",
        durationMs: 6200,
      },
      {
        videoId: "O130JxSAJcE",
        startSeconds: 110,
        label: "Jiwoo · Berry Very Me in Guam",
        durationMs: 6000,
      },
      {
        videoId: "7bkcfXCRLrY",
        startSeconds: 95,
        label: "Ye-on · Jeju Trip With Mom",
        durationMs: 6000,
      },
      {
        videoId: "RE0k_4Ip_ns",
        startSeconds: 140,
        label: "Stella · Twinkle Osaka Holiday",
        durationMs: 6000,
      },
    ],
  },
  {
    seriesSlug: "hearts-chase",
    starterVideoIds: ["Ay7nG31ayEM", "40gbowq0sD4"],
    matchBadge: "99% Match · Original Series",
    cuts: [
      {
        videoId: "Ay7nG31ayEM",
        startSeconds: 30,
        label: "EP.1 · Hearts Museum Grand Opening",
        durationMs: 6200,
      },
      {
        videoId: "40gbowq0sD4",
        startSeconds: 120,
        label: "EP.2 · Music Quiz & Painting",
        durationMs: 6000,
      },
      {
        videoId: "cUf-j5Nv_IM",
        startSeconds: 165,
        label: "EP.5 · Everland Spring Picnic",
        durationMs: 6000,
      },
      {
        videoId: "sPlnx4uPHus",
        startSeconds: 190,
        label: "EP.17 · Running Dead Survival",
        durationMs: 6000,
      },
    ],
  },
];

export function buildShuffledHeroReels(excludeFirstSlug?: string | null): HeroSeriesReel[] {
  const pool = [...HERO_SERIES_REELS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  // Prefer rotating away from the last landing series AND avoid landing on Hearts Chase too often
  const preferredIdx = pool.findIndex(
    (reel) =>
      reel.seriesSlug !== excludeFirstSlug &&
      reel.seriesSlug !== "hearts-chase",
  );
  if (preferredIdx > 0) {
    const [picked] = pool.splice(preferredIdx, 1);
    pool.unshift(picked);
  } else if (pool[0]?.seriesSlug === excludeFirstSlug && pool.length > 1) {
    [pool[0], pool[1]] = [pool[1], pool[0]];
  }

  return pool;
}

export function pickStarterVideoId(reel: HeroSeriesReel): string {
  // 80% favor index 0 (primary EP.1), 20% rotate alternate EP.1/starter within series
  if (reel.starterVideoIds.length > 1 && Math.random() < 0.22) {
    const altIdx = 1 + Math.floor(Math.random() * (reel.starterVideoIds.length - 1));
    return reel.starterVideoIds[altIdx];
  }
  return reel.starterVideoIds[0];
}
