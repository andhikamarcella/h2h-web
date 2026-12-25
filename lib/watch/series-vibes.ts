import type { SeriesSlug } from "./catalog";

export interface SeriesFunMoment {
  label: string;
  emoji: string;
  videoId: string;
  startSeconds: number;
  quips: string;
}

export interface SeriesVibeMeta {
  moodPill: string;
  funnyHook: string;
  cuteReactions: { emoji: string; label: string }[];
  funMoments: SeriesFunMoment[];
}

export const SERIES_VIBES: Record<SeriesSlug, SeriesVibeMeta> = {
  "hearts-chase": {
    moodPill: "Variety",
    funnyHook:
      "The members take on art quizzes, baking battles, haunted houses, and zombie tag.",
    cuteReactions: [
      { emoji: "😂", label: "Funny" },
      { emoji: "😱", label: "Thrilling" },
      { emoji: "❤️", label: "Favorite" },
    ],
    funMoments: [
      {
        label: "Hearts Museum",
        emoji: "🖼️",
        videoId: "Ay7nG31ayEM",
        startSeconds: 28,
        quips: "EP.1 — Opening the museum and judging each other's work.",
      },
      {
        label: "Dessert Battle",
        emoji: "🧁",
        videoId: "bXSTgYC5dUY",
        startSeconds: 45,
        quips: "EP.14 — Cupcake decorating challenge.",
      },
      {
        label: "Running Dead",
        emoji: "🏃",
        videoId: "sPlnx4uPHus",
        startSeconds: 32,
        quips: "EP.17 — Zombie survival chase.",
      },
    ],
  },
  "two-three-h2h": {
    moodPill: "Variety",
    funnyHook:
      "Overnight trips, nametag races, karaoke, and classroom games.",
    cuteReactions: [
      { emoji: "😂", label: "Funny" },
      { emoji: "🔥", label: "Exciting" },
      { emoji: "❤️", label: "Favorite" },
    ],
    funMoments: [
      {
        label: "Morning Mission",
        emoji: "☀️",
        videoId: "M3bXQeTZOmI",
        startSeconds: 30,
        quips: "Early morning wake-up game on their trip.",
      },
      {
        label: "Nametag Race",
        emoji: "⚡",
        videoId: "J3jGBOMU7oU",
        startSeconds: 40,
        quips: "EP.4 — Superpower nametag race.",
      },
      {
        label: "Classroom Games",
        emoji: "🏫",
        videoId: "pw83vg3mW-4",
        startSeconds: 42,
        quips: "EP.9 — Mochi relay and Red Light, Green Light.",
      },
    ],
  },
  "s2cret-diary": {
    moodPill: "Travel",
    funnyHook:
      "Travel diaries from Jeju, Tokyo, Macau, and Hong Kong.",
    cuteReactions: [
      { emoji: "✨", label: "Cozy" },
      { emoji: "✈️", label: "Travel" },
      { emoji: "❤️", label: "Favorite" },
    ],
    funMoments: [
      {
        label: "Jeju Room Picks",
        emoji: "🏝️",
        videoId: "DKV6oCq0aac",
        startSeconds: 25,
        quips: "EP.2 — Night beach walk and picking roommates.",
      },
      {
        label: "Tokyo Trip",
        emoji: "🧸",
        videoId: "Xr1rwMKLe7A",
        startSeconds: 30,
        quips: "EP.7 — Monjayaki dinner and Pokémon Center visit.",
      },
      {
        label: "Hong Kong Night",
        emoji: "🎡",
        videoId: "kmg3SEosPAs",
        startSeconds: 28,
        quips: "EP.11 — Dinner with a view and Ferris wheel ride.",
      },
    ],
  },
  "crunchy-hearts": {
    moodPill: "Shorts & Fun",
    funnyHook:
      "MV commentaries, ASMR, food reviews, and mini challenges.",
    cuteReactions: [
      { emoji: "🍰", label: "Food" },
      { emoji: "😂", label: "Funny" },
      { emoji: "❤️", label: "Favorite" },
    ],
    funMoments: [
      {
        label: "Carmen's Bali Tour",
        emoji: "🌴",
        videoId: "p6usOMIf8zg",
        startSeconds: 24,
        quips: "EP.3 — Carmen introduces favorite Bali dishes.",
      },
      {
        label: "Slime ASMR",
        emoji: "🎙️",
        videoId: "chGbnVaOtU4",
        startSeconds: 32,
        quips: "EP.5 — Yuha & Ian try slime and squishy ASMR.",
      },
      {
        label: "Cake Review",
        emoji: "🍓",
        videoId: "6tuqbGsyswI",
        startSeconds: 26,
        quips: "EP.6 — Strawberry cream cake tasting.",
      },
    ],
  },
  bh2nd: {
    moodPill: "Behind the Scenes",
    funnyHook:
      "Backstage moments from music shows, recordings, tours, and MV shoots.",
    cuteReactions: [
      { emoji: "🎬", label: "Backstage" },
      { emoji: "✨", label: "Music" },
      { emoji: "❤️", label: "Favorite" },
    ],
    funMoments: [
      {
        label: "Jakarta Diary",
        emoji: "🇮🇩",
        videoId: "uyHkwnkTVwU",
        startSeconds: 25,
        quips: "Backstage in Jakarta before going on stage.",
      },
      {
        label: "Japan Promotions",
        emoji: "🎀",
        videoId: "NIVIoNmurJs",
        startSeconds: 30,
        quips: "Behind the scenes during Japan promos.",
      },
    ],
  },
  "solo-unit-vlogs": {
    moodPill: "Vlogs",
    funnyHook:
      "Personal travel vlogs, hometown visits, and everyday clips filmed by the members.",
    cuteReactions: [
      { emoji: "🎥", label: "Vlog" },
      { emoji: "✈️", label: "Trip" },
      { emoji: "❤️", label: "Favorite" },
    ],
    funMoments: [
      {
        label: "Holiday Highlights",
        emoji: "✈️",
        videoId: "7bkcfXCRLrY",
        startSeconds: 22,
        quips: "Ye-on's trip to Jeju with her mom.",
      },
    ],
  },
  "stages-specials": {
    moodPill: "Music & Stages",
    funnyHook:
      "Official music videos, dance practices, and award-show stages.",
    cuteReactions: [
      { emoji: "🔥", label: "Stage" },
      { emoji: "🎵", label: "MV" },
      { emoji: "❤️", label: "Favorite" },
    ],
    funMoments: [
      {
        label: "MAMA Dance Break",
        emoji: "🏆",
        videoId: "XKo65ZqapTU",
        startSeconds: 58,
        quips: "Rehearsal for the 2026 MAMA stage.",
      },
      {
        label: "XOXO Special",
        emoji: "💌",
        videoId: "EwZosfbK5Ec",
        startSeconds: 48,
        quips: "Special clip from XOXO, GOS2IP GIRL.",
      },
    ],
  },
};
