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
    moodPill: "Chaos Level: 1000%",
    funnyHook:
      "Eight rookies trying to stay graceful in an art gallery, then immediately screaming through haunted halls and zombie sprints.",
    cuteReactions: [
      { emoji: "😂", label: "Chaotic" },
      { emoji: "😱", label: "Screaming Trio" },
      { emoji: "🍓", label: "Cute!" },
    ],
    funMoments: [
      {
        label: "Museum Diva Mode",
        emoji: "🖼️",
        videoId: "Ay7nG31ayEM",
        startSeconds: 28,
        quips: "Stella & Ian walking in pretending they aren't lost.",
      },
      {
        label: "Dessert Patissiers",
        emoji: "🧁",
        videoId: "bXSTgYC5dUY",
        startSeconds: 45,
        quips: "Confidence 100%, kitchen safety questionable.",
      },
      {
        label: "Running Dead Panic",
        emoji: "🧟‍♀️",
        videoId: "sPlnx4uPHus",
        startSeconds: 32,
        quips: "Choreography training vs running from zombies.",
      },
    ],
  },
  "two-three-h2h": {
    moodPill: "Zero Filter Sleepover",
    funnyHook:
      "All-night karaoke madness, shameless nametag betrayal, and Carmen hitting notes nobody asked for at 2 AM.",
    cuteReactions: [
      { emoji: "🤣", label: "Too Funny" },
      { emoji: "🍋", label: "Fresh!" },
      { emoji: "🔮", label: "Iconic" },
    ],
    funMoments: [
      {
        label: "2AM Miracle Morning",
        emoji: "☀️",
        videoId: "M3bXQeTZOmI",
        startSeconds: 30,
        quips: "Who actually sleeps on a variety trip?",
      },
      {
        label: "Superpower Betrayal",
        emoji: "⚡",
        videoId: "J3jGBOMU7oU",
        startSeconds: 40,
        quips: "Friendships tested over velvet nametags.",
      },
      {
        label: "Classroom Snack Raid",
        emoji: "🏫",
        videoId: "pw83vg3mW-4",
        startSeconds: 42,
        quips: "Fruit mochi chaos & Red Light Green Light classroom mayhem.",
      },
    ],
  },
  "s2cret-diary": {
    moodPill: "Pure BFF Healing",
    funnyHook:
      "Jeju ocean breezes, handmade BFF rings, Tokyo Pokémon splurges, and eight besties turning every hotel room into a pajama party.",
    cuteReactions: [
      { emoji: "🥹", label: "Precious" },
      { emoji: "💖", label: "BFF Goals" },
      { emoji: "🎡", label: "Cozy!" },
    ],
    funMoments: [
      {
        label: "Jeju Roommate Draft",
        emoji: "🏝️",
        videoId: "DKV6oCq0aac",
        startSeconds: 25,
        quips: "The most dramatic room selection in idol history.",
      },
      {
        label: "Tokyo Pokémon Chaos",
        emoji: "🧸",
        videoId: "Xr1rwMKLe7A",
        startSeconds: 30,
        quips: "Zero self-control inside Shibuya toy aisles.",
      },
      {
        label: "Hong Kong Night Ferris",
        emoji: "🎡",
        videoId: "kmg3SEosPAs",
        startSeconds: 28,
        quips: "City lights, giant smiles, and windy hair.",
      },
    ],
  },
  "crunchy-hearts": {
    moodPill: "ASMR & Snack Attack",
    funnyHook:
      "Tiny microphones meeting crunchy slime, Carmen hosting a chaotic Bali sunlight tour, and ruthless Japanese convenience-store bowling.",
    cuteReactions: [
      { emoji: "🍰", label: "Yummy!" },
      { emoji: "🎙️", label: "Tingly" },
      { emoji: "🌴", label: "Sunny!" },
    ],
    funMoments: [
      {
        label: "Carmen Sunny Tour",
        emoji: "🌴",
        videoId: "p6usOMIf8zg",
        startSeconds: 24,
        quips: "\"Enak banget!\" energy turned up to max.",
      },
      {
        label: "Slime & Squishy ASMR",
        emoji: "🎙️",
        videoId: "chGbnVaOtU4",
        startSeconds: 32,
        quips: "Yuha & Ian whispering while trying not to giggle.",
      },
      {
        label: "Strawberry Cake Judge",
        emoji: "🍓",
        videoId: "6tuqbGsyswI",
        startSeconds: 26,
        quips: "Very serious scientific dessert journalism.",
      },
    ],
  },
  bh2nd: {
    moodPill: "Stage vs Waiting Room",
    funnyHook:
      "Fierce music-show camera stares for three minutes, followed immediately by trading snacks in hoodies backstage.",
    cuteReactions: [
      { emoji: "🎬", label: "Cinematic" },
      { emoji: "🫶", label: "Proud!" },
      { emoji: "✨", label: "Glowing" },
    ],
    funMoments: [
      {
        label: "Jakarta Stage Diary",
        emoji: "🇮🇩",
        videoId: "uyHkwnkTVwU",
        startSeconds: 25,
        quips: "Backstage excitement right before hitting Jakarta.",
      },
      {
        label: "Japan Promo Moments",
        emoji: "🎀",
        videoId: "NIVIoNmurJs",
        startSeconds: 30,
        quips: "Heart eyes and adorable fanmeeting banter.",
      },
    ],
  },
  "solo-unit-vlogs": {
    moodPill: "Pocket Cam Giggles",
    funnyHook:
      "Real shaky handheld vlogs from Jeju family dinners, Bali sunsets, and airport duty-free wanders.",
    cuteReactions: [
      { emoji: "🎥", label: "Cozy Cam" },
      { emoji: "🌺", label: "Vacation!" },
      { emoji: "💗", label: "Sweet" },
    ],
    funMoments: [
      {
        label: "Holiday Cam Highlights",
        emoji: "✈️",
        videoId: "7bkcfXCRLrY",
        startSeconds: 22,
        quips: "POV: You're tagging along on vacation.",
      },
    ],
  },
  "stages-specials": {
    moodPill: "Stage Presence Max",
    funnyHook:
      "Eight sharp silhouettes nailing award-show dance breaks and cinematic music videos—then laughing between takes.",
    cuteReactions: [
      { emoji: "🔥", label: "Iconic" },
      { emoji: "💃", label: "Crisp!" },
      { emoji: "🍋", label: "Refreshing" },
    ],
    funMoments: [
      {
        label: "2026 MAMA Dance Break",
        emoji: "🏆",
        videoId: "XKo65ZqapTU",
        startSeconds: 58,
        quips: "Synced footwork before sweeping the MAMA stage.",
      },
      {
        label: "XOXO, GOS2IP GIRL",
        emoji: "💌",
        videoId: "EwZosfbK5Ec",
        startSeconds: 48,
        quips: "Pure chaos masked as teen-drama perfection.",
      },
    ],
  },
};
