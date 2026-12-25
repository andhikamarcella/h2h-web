import type { SeriesSlug } from "./catalog";

export const HEARTSFLIX_BRAND_ASSETS = {
  h2hGothicLogo: "/images/heartsflix/logo-h2h-gothic.webp",
  h2hAltLogo: "/images/heartsflix/logo-h2h-alt.webp",
  heartsflixWordmark: "/images/heartsflix/logo-heartsflix.webp",
  groupBanner: "/images/heartsflix/group-h2h-photo.webp",
} as const;

/** Custom poster art mapped to our 7 core Heartflix series */
export const SERIES_POSTER_MAP: Record<SeriesSlug, string> = {
  "hearts-chase": "/images/heartsflix/orig-hearts-chase.webp",
  "two-three-h2h": "/images/heartsflix/orig-dul-set-hatuha.webp",
  "crunchy-hearts": "/images/heartsflix/orig-crunchy-hearts.webp",
  "s2cret-diary": "/images/heartsflix/orig-s2cret-diary.webp",
  bh2nd: "/images/heartsflix/orig-production-bh2nd.webp",
  "solo-unit-vlogs": "/images/heartsflix/orig-vlogs.webp",
  "stages-specials": "/images/heartsflix/perf-awards-festival.webp",
};

export interface EraPosterCard {
  eraKey: string;
  slug: string;
  label: string;
  image: string;
  year: string;
  count: number;
}

export const ERA_POSTER_CARDS: EraPosterCard[] = [
  {
    eraKey: "ICONIC HEART",
    slug: "era-iconic-heart",
    label: "Iconic Heart",
    image: "/images/heartsflix/era-iconic-heart.webp",
    year: "2026",
    count: 47,
  },
  {
    eraKey: "Lemon Tang",
    slug: "era-lemon-tang",
    label: "Lemon Tang",
    image: "/images/heartsflix/era-lemon-tang.webp",
    year: "2026",
    count: 53,
  },
  {
    eraKey: "RUDE!",
    slug: "era-rude",
    label: "RUDE!",
    image: "/images/heartsflix/era-rude.webp",
    year: "2026",
    count: 45,
  },
  {
    eraKey: "FOCUS",
    slug: "era-focus",
    label: "FOCUS",
    image: "/images/heartsflix/era-focus.webp",
    year: "2025",
    count: 49,
  },
  {
    eraKey: "STYLE",
    slug: "era-style",
    label: "STYLE",
    image: "/images/heartsflix/era-style.webp",
    year: "2025",
    count: 30,
  },
  {
    eraKey: "The Chase",
    slug: "era-the-chase",
    label: "The Chase",
    image: "/images/heartsflix/era-the-chase.webp",
    year: "2025",
    count: 50,
  },
];

export interface ArtworkCollectionItem {
  id: string;
  title: string;
  image: string;
  href: string;
  badge?: string;
}

export interface ArtworkCollectionShelf {
  id: string;
  titleId: string;
  titleEn: string;
  subtitleId: string;
  subtitleEn: string;
  items: ArtworkCollectionItem[];
}

export const WHATS_NEW_ARTWORK_ITEMS: ArtworkCollectionItem[] = [
  {
    id: "new-bh2nd-1",
    title: "Daily BH2ND Highlight",
    image: "/images/heartsflix/new-daily-bh2nd-1.webp",
    href: "/watch/collection/daily-bh2nd",
    badge: "BH2ND",
  },
  {
    id: "new-bh2nd-2",
    title: "Backstage Moments",
    image: "/images/heartsflix/new-daily-bh2nd-2.webp",
    href: "/watch/collection/daily-bh2nd",
    badge: "Originals",
  },
  {
    id: "new-vlogs-1",
    title: "Member Vlog Update",
    image: "/images/heartsflix/new-vlogs-1.webp",
    href: "/watch/series/solo-unit-vlogs",
    badge: "Vlogs",
  },
  {
    id: "new-solo-var-1",
    title: "Solo Variety Feature",
    image: "/images/heartsflix/new-solo-variety-1.webp",
    href: "/watch/collection/solo-variety",
    badge: "Variety",
  },
  {
    id: "new-vlogs-2",
    title: "Travel Diary Clip",
    image: "/images/heartsflix/new-vlogs-2.webp",
    href: "/watch/series/solo-unit-vlogs",
    badge: "Vlogs",
  },
  {
    id: "new-perf-1",
    title: "Stage & Festival Cut",
    image: "/images/heartsflix/new-perf-1.webp",
    href: "/watch/collection/awards-festival",
    badge: "Stage",
  },
  {
    id: "new-vlogs-3",
    title: "Daily Vlog Special",
    image: "/images/heartsflix/new-vlogs-3.webp",
    href: "/watch/series/solo-unit-vlogs",
    badge: "Vlogs",
  },
];

export const HEARTSFLIX_ARTWORK_SHELVES: ArtworkCollectionShelf[] = [
  {
    id: "originals",
    titleId: "Original Hearts2Hearts",
    titleEn: "Hearts2Hearts Originals",
    subtitleId: "18 serial original, dokumenter, dan konten spesial",
    subtitleEn: "18 original series, behind-the-scenes, and special shows",
    items: [
      { id: "orig-hc", title: "Hearts Chase", image: "/images/heartsflix/orig-hearts-chase.webp", href: "/watch/series/hearts-chase", badge: "20 EP" },
      { id: "orig-dsh", title: "Dul, Set, Hatuha", image: "/images/heartsflix/orig-dul-set-hatuha.webp", href: "/watch/series/two-three-h2h", badge: "10 EP" },
      { id: "orig-ch", title: "Crunchy Hearts", image: "/images/heartsflix/orig-crunchy-hearts.webp", href: "/watch/series/crunchy-hearts", badge: "17 EP" },
      { id: "orig-sd", title: "S2cret Diary", image: "/images/heartsflix/orig-s2cret-diary.webp", href: "/watch/series/s2cret-diary", badge: "12 EP" },
      { id: "orig-pb", title: "Production BH2ND", image: "/images/heartsflix/orig-production-bh2nd.webp", href: "/watch/series/bh2nd", badge: "BH2ND" },
      { id: "orig-db", title: "Daily BH2ND", image: "/images/heartsflix/orig-daily-bh2nd.webp", href: "/watch/collection/daily-bh2nd", badge: "72 EP" },
      { id: "orig-vl", title: "Vlogs", image: "/images/heartsflix/orig-vlogs.webp", href: "/watch/series/solo-unit-vlogs", badge: "15 EP" },
      { id: "orig-ch2h", title: "Chat Hearts2Hearts", image: "/images/heartsflix/orig-chat-h2h.webp", href: "/watch/collection/chat-hearts2hearts", badge: "12 EP" },
      { id: "orig-ch2hb", title: "Chat H2H Behind", image: "/images/heartsflix/orig-chat-h2h-behind.webp", href: "/watch/collection/chat-hearts2hearts-behind", badge: "7 EP" },
      { id: "orig-pl", title: "H2H Plushies", image: "/images/heartsflix/orig-plushies.webp", href: "/watch/collection/hearts2hearts-plushies", badge: "Special" },
      { id: "orig-dw", title: "The Devil Wears H2H", image: "/images/heartsflix/orig-devil-wears-h2h.webp", href: "/watch/collection/the-devil-wears-h2h", badge: "Special" },
      { id: "orig-cg", title: "Clean Girls' Night in LA", image: "/images/heartsflix/orig-clean-girls-la.webp", href: "/watch/collection/clean-girls-night-la", badge: "Special" },
      { id: "orig-g1", title: "Gal to Gal 1", image: "/images/heartsflix/orig-gal-to-gal-1.webp", href: "/watch/collection/gal-to-gal-1", badge: "Special" },
      { id: "orig-g2", title: "Gal to Gal 2", image: "/images/heartsflix/orig-gal-to-gal-2.webp", href: "/watch/collection/gal-to-gal-2", badge: "Special" },
      { id: "orig-hp", title: "Random Hot Pot Challenge", image: "/images/heartsflix/orig-hot-pot.webp", href: "/watch/collection/random-hot-pot", badge: "Special" },
      { id: "orig-gg", title: "XOXO, GOS2IP GIRL", image: "/images/heartsflix/orig-gossip-girl.webp", href: "/watch/collection/xoxo-gossip-girl", badge: "Special" },
      { id: "orig-bw", title: "Bowling", image: "/images/heartsflix/orig-bowling.webp", href: "/watch/collection/h2h-bowling", badge: "Special" },
      { id: "orig-pod", title: "HeartsPod", image: "/images/heartsflix/orig-heartspod.webp", href: "/watch/collection/heartspod", badge: "3 EP" },
    ],
  },
  {
    id: "variety",
    titleId: "Variety & Tamu",
    titleEn: "Variety Shows",
    subtitleId: "8 koleksi penampilan variety, radio, dan acara tamu",
    subtitleEn: "8 variety, radio, and guest appearance collections",
    items: [
      { id: "var-solo", title: "Solo Variety", image: "/images/heartsflix/var-solo-variety.webp", href: "/watch/collection/solo-variety", badge: "37 EP" },
      { id: "var-guest", title: "Guest Variety", image: "/images/heartsflix/var-guest-variety.webp", href: "/watch/collection/guest-variety", badge: "39 EP" },
      { id: "var-ir", title: "Interviews & Radio", image: "/images/heartsflix/var-interviews-radio.webp", href: "/watch/collection/interviews-radio", badge: "21 EP" },
      { id: "var-sb", title: "Sumbakkokjil 2", image: "/images/heartsflix/var-sumbakkokjil2.webp", href: "/watch/collection/sumbakkokjil-2", badge: "3 EP" },
      { id: "var-it", title: "Idol's Table", image: "/images/heartsflix/var-idolstable.webp", href: "/watch/collection/idols-table", badge: "18 EP" },
      { id: "var-as", title: "Amazing Saturday", image: "/images/heartsflix/var-amazing-saturday.webp", href: "/watch/collection/amazing-saturday", badge: "EP.388" },
      { id: "var-mm", title: "Men On A Mission", image: "/images/heartsflix/var-men-on-a-mission.webp", href: "/watch/collection/men-on-a-mission", badge: "EP.520" },
      { id: "var-is", title: "ISAC 2025", image: "/images/heartsflix/var-isac-2025.webp", href: "/watch/collection/isac-2025", badge: "7 EP" },
    ],
  },
  {
    id: "performances",
    titleId: "Panggung & Performa",
    titleEn: "Performances",
    subtitleId: "7 koleksi award show, Studio Choom, Dance Practice, dan showcase",
    subtitleEn: "7 performance collections across awards, Studio Choom & showcases",
    items: [
      { id: "perf-aw", title: "Awards & Festivals", image: "/images/heartsflix/perf-awards-festival.webp", href: "/watch/collection/awards-festival", badge: "33 EP" },
      { id: "perf-dp", title: "Dance Practice", image: "/images/heartsflix/perf-dance-practice.webp", href: "/watch/collection/dance-practice", badge: "15 EP" },
      { id: "perf-sc", title: "Studio Choom", image: "/images/heartsflix/perf-studio-choom.webp", href: "/watch/collection/studio-choom", badge: "9 EP" },
      { id: "perf-m2", title: "M2 Productions", image: "/images/heartsflix/perf-m2-productions.webp", href: "/watch/collection/m2-productions", badge: "9 EP" },
      { id: "perf-ft", title: "The First Take", image: "/images/heartsflix/perf-the-first-take.webp", href: "/watch/collection/the-first-take", badge: "2 EP" },
      { id: "perf-ots", title: "On The Spot", image: "/images/heartsflix/perf-on-the-spot.webp", href: "/watch/collection/on-the-spot", badge: "4K" },
      { id: "perf-coh", title: "Chase Our Hearts", image: "/images/heartsflix/perf-chase-our-hearts.webp", href: "/watch/collection/chase-our-hearts", badge: "Full" },
    ],
  },
  {
    id: "music-shows",
    titleId: "Panggung Music Show",
    titleEn: "Music Show Archive",
    subtitleId: "8 era panggung music show dari The Chase hingga Iconic Heart",
    subtitleEn: "8 eras of music show stages from The Chase to Iconic Heart",
    items: [
      { id: "ms-ih", title: "Iconic Heart (KR)", image: "/images/heartsflix/ms-iconic-heart-kr.webp", href: "/watch/collection/ms-iconic-heart-kr", badge: "3 EP" },
      { id: "ms-15", title: "15-Love", image: "/images/heartsflix/ms-15-love.webp", href: "/watch/collection/ms-15-love", badge: "4 EP" },
      { id: "ms-lt", title: "Lemon Tang", image: "/images/heartsflix/ms-lemon-tang.webp", href: "/watch/collection/ms-lemon-tang", badge: "11 EP" },
      { id: "ms-rd", title: "RUDE!", image: "/images/heartsflix/ms-rude.webp", href: "/watch/collection/ms-rude", badge: "10 EP" },
      { id: "ms-fc", title: "FOCUS", image: "/images/heartsflix/ms-focus.webp", href: "/watch/collection/ms-focus", badge: "15 EP" },
      { id: "ms-pp", title: "Pretty Please", image: "/images/heartsflix/ms-pretty-please.webp", href: "/watch/collection/ms-pretty-please", badge: "5 EP" },
      { id: "ms-st", title: "STYLE", image: "/images/heartsflix/ms-style.webp", href: "/watch/collection/ms-style", badge: "7 EP" },
      { id: "ms-tc", title: "The Chase", image: "/images/heartsflix/ms-the-chase.webp", href: "/watch/collection/ms-the-chase", badge: "16 EP" },
    ],
  },
  {
    id: "misc",
    titleId: "Lainnya (Miscellaneous)",
    titleEn: "Miscellaneous",
    subtitleId: "Music Video, Weverse Live (62!), trailer, dan panduan fanchant",
    subtitleEn: "Music videos, Weverse lives (62!), trailers, and cheering guides",
    items: [
      { id: "misc-mv", title: "Music Videos", image: "/images/heartsflix/misc-music-videos.webp", href: "/watch/collection/music-videos", badge: "11 EP" },
      { id: "misc-wv", title: "Weverse Live", image: "/images/heartsflix/misc-weverse-live.webp", href: "/watch/collection/weverse-live", badge: "62 EP" },
      { id: "misc-tr", title: "Trailer & Mood Sampler", image: "/images/heartsflix/misc-trailer-sampler.webp", href: "/watch/collection/trailers-samplers", badge: "20 EP" },
      { id: "misc-cg", title: "Cheering Guide", image: "/images/heartsflix/misc-cheering-guide.webp", href: "/watch/collection/cheering-guide", badge: "5 EP" },
    ],
  },
];
