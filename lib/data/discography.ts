export interface Track {
  number: number;
  title: string;
  koreanTitle?: string;
  isTitle?: boolean;
  note?: string;
}

export interface AlbumRelease {
  slug: string;
  title: string;
  type: string;
  releaseDate: string;
  eraTag: string;
  conceptSummary: string;
  youtubeId: string;
  youtubeTitle: string;
  coverUrl: string;
  accentGradient: string;
  editions?: string[];
  tracks: Track[];
  streamingLinks: {
    youtube: string;
    spotifySearch: string;
    appleMusicSearch: string;
  };
  officialSource: { label: string; url: string };
}

export const DISCOGRAPHY: AlbumRelease[] = [
  {
    slug: "iconic-heart",
    title: "ICONIC HEART",
    type: "Japan 1st Single Album",
    releaseDate: "2026-08-12",
    eraTag: "Japan Debut Era",
    conceptSummary:
      "Hearts2Hearts' sparkling Japanese debut single featuring the title track 'ICONIC HEART' alongside Japanese versions of 'Lemon Tang' and 'RUDE!', released across Limited Editions A–D and Regular Edition.",
    youtubeId: "chl0R8C4NJ8",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'ICONIC HEART' MV | SMTOWN",
    coverUrl: "https://hearts2heartsofficial.jp/assets/img/iconic-heart-regular.jpg?v=20457012",
    accentGradient: "from-sky-300 via-pink-200 to-yellow-200",
    editions: [
      "UNIVERSAL MUSIC STORE Limited Edition",
      "First Limited Edition A / B / C / D",
      "Regular Edition",
    ],
    tracks: [
      { number: 1, title: "ICONIC HEART", isTitle: true, note: "Japan debut title single" },
      { number: 2, title: "Lemon Tang (Japanese Ver.)" },
      { number: 3, title: "RUDE! (Japanese Ver.)" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=chl0R8C4NJ8",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20ICONIC%20HEART",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20ICONIC%20HEART",
    },
    officialSource: {
      label: "Hearts2Hearts Japan Official Discography",
      url: "https://hearts2heartsofficial.jp/discography/",
    },
  },
  {
    slug: "lemon-tang",
    title: "Lemon Tang",
    type: "The 2nd Mini Album",
    releaseDate: "2026-06-22",
    eraTag: "Lemon Tang Summer",
    conceptSummary:
      "Sun-drenched summer mini-album filmed across sunlit oceans and lemon orchards in Okinawa. Blends tart lemon zest with sweet pop harmonies—symbolizing how 'you and I' become a balanced, unforgettable 'us.'",
    youtubeId: "1VqxWNwgf5Q",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'Lemon Tang' MV | SMTOWN",
    coverUrl: "https://hearts2heartsofficial.jp/assets/img/lemon-tang-jp-exclusive.jpg?v=20457012",
    accentGradient: "from-yellow-300 via-lime-200 to-sky-300",
    editions: ["Lemon Sun Photobook Ver.", "Lemon Beach Photobook Ver.", "Summer Kit Ver."],
    tracks: [
      { number: 1, title: "Lemon Tang", isTitle: true, note: "Refreshing citrus summer title track" },
      { number: 2, title: "15-LOVE" },
      { number: 3, title: "Baby Steps", koreanTitle: "처음투성이" },
      { number: 4, title: "heart emoji (♡)" },
      { number: 5, title: "Secret Recipe" },
      { number: 6, title: "RUDE!" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=1VqxWNwgf5Q",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20Lemon%20Tang",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20Lemon%20Tang",
    },
    officialSource: {
      label: "Hearts2Hearts Japan Official Discography",
      url: "https://hearts2heartsofficial.jp/discography/",
    },
  },
  {
    slug: "rude",
    title: "RUDE!",
    type: "Digital Single",
    releaseDate: "2026-02-20",
    eraTag: "2026 Bold Pop",
    conceptSummary:
      "High-voltage cheeky pop single unveiled alongside their first fanmeeting tour HEARTS 2 HOUSE, later followed by a Japanese digital version on March 18, 2026.",
    youtubeId: "F7sGJVUrkjQ",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'RUDE!' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/F7sGJVUrkjQ/maxresdefault.jpg",
    accentGradient: "from-pink-300 via-violet-200 to-sky-200",
    tracks: [
      { number: 1, title: "RUDE!", isTitle: true, note: "Korean release (Feb 20, 2026)" },
      { number: 2, title: "RUDE! (Japanese Ver.)", note: "Released Mar 18, 2026" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=F7sGJVUrkjQ",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20RUDE",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20RUDE",
    },
    officialSource: {
      label: "Hearts2Hearts Japan Official Discography",
      url: "https://hearts2heartsofficial.jp/discography/",
    },
  },
  {
    slug: "focus",
    title: "FOCUS",
    type: "The 1st Mini Album",
    releaseDate: "2025-10-20",
    eraTag: "First Mini Album",
    conceptSummary:
      "Hearts2Hearts' debut EP anchored by sleek precision choreography on 'FOCUS' and pre-release favorite 'Pretty Please', showcasing eight-member vocal blend across six vibrant tracks.",
    youtubeId: "Ur7aK4FvK-U",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'FOCUS' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/Ur7aK4FvK-U/maxresdefault.jpg",
    accentGradient: "from-indigo-200 via-sky-200 to-cyan-200",
    tracks: [
      { number: 1, title: "FOCUS", isTitle: true },
      { number: 2, title: "Apple Pie" },
      { number: 3, title: "Pretty Please", note: "Pre-release single (Sep 24, 2025)" },
      { number: 4, title: "Flutter" },
      { number: 5, title: "Blue Moon" },
      { number: 6, title: "STYLE", note: "Physical album track" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=Ur7aK4FvK-U",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20FOCUS",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20FOCUS",
    },
    officialSource: {
      label: "Hearts2Hearts Japan Official Discography",
      url: "https://hearts2heartsofficial.jp/discography/",
    },
  },
  {
    slug: "pretty-please",
    title: "Pretty Please",
    type: "Pre-Release Digital Single",
    releaseDate: "2025-09-24",
    eraTag: "Pre-Release Sparkle",
    conceptSummary:
      "Bright, storybook pre-release digital single leading into the FOCUS mini-album era, radiating pastel cheer and intricate group formations.",
    youtubeId: "ufwB9Uja_wM",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'Pretty Please' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/ufwB9Uja_wM/maxresdefault.jpg",
    accentGradient: "from-pink-200 via-rose-100 to-sky-200",
    tracks: [{ number: 1, title: "Pretty Please", isTitle: true }],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=ufwB9Uja_wM",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20Pretty%20Please",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20Pretty%20Please",
    },
    officialSource: {
      label: "Hearts2Hearts Japan Official Discography",
      url: "https://hearts2heartsofficial.jp/discography/",
    },
  },
  {
    slug: "style",
    title: "STYLE",
    type: "Digital Single",
    releaseDate: "2025-06-18",
    eraTag: "Summer Breeze 2025",
    conceptSummary:
      "A joyful, upbeat summer digital single celebrating confidence and self-expression, later featured on physical editions of FOCUS.",
    youtubeId: "n7kFRxFIPrI",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'STYLE' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/n7kFRxFIPrI/maxresdefault.jpg",
    accentGradient: "from-sky-200 via-cyan-100 to-yellow-200",
    tracks: [{ number: 1, title: "STYLE", isTitle: true }],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=n7kFRxFIPrI",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20STYLE",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20STYLE",
    },
    officialSource: {
      label: "SM Entertainment Artist Profile",
      url: "https://www.smentertainment.com/artist/hearts2hearts/",
    },
  },
  {
    slug: "the-chase",
    title: "The Chase",
    type: "1st Single Album (Debut)",
    releaseDate: "2025-02-24",
    eraTag: "Debut Era",
    conceptSummary:
      "SM Entertainment's historic 8-member debut single album. 'The Chase' pairs dreamy, mysterious synth textures with a bass-driven second half—telling the story of eight girls forging their own path.",
    youtubeId: "kxUA2wwYiME",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'The Chase' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/kxUA2wwYiME/maxresdefault.jpg",
    accentGradient: "from-sky-300 via-blue-200 to-indigo-200",
    tracks: [
      { number: 1, title: "The Chase", isTitle: true, note: "Debut title single" },
      { number: 2, title: "Butterflies" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=kxUA2wwYiME",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20The%20Chase",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20The%20Chase",
    },
    officialSource: {
      label: "SM Entertainment Artist Profile",
      url: "https://www.smentertainment.com/artist/hearts2hearts/",
    },
  },
];

export function getAlbumBySlug(slug: string): AlbumRelease | undefined {
  return DISCOGRAPHY.find((a) => a.slug.toLowerCase() === slug.toLowerCase());
}
