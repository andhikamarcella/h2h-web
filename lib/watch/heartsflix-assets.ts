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
  label: string;
  image: string;
  year: string;
}

export const ERA_POSTER_CARDS: EraPosterCard[] = [
  {
    eraKey: "ICONIC HEART",
    label: "Iconic Heart",
    image: "/images/heartsflix/era-iconic-heart.webp",
    year: "2026",
  },
  {
    eraKey: "Lemon Tang",
    label: "Lemon Tang",
    image: "/images/heartsflix/era-lemon-tang.webp",
    year: "2026",
  },
  {
    eraKey: "RUDE!",
    label: "RUDE!",
    image: "/images/heartsflix/era-rude.webp",
    year: "2026",
  },
  {
    eraKey: "FOCUS",
    label: "FOCUS",
    image: "/images/heartsflix/era-focus.webp",
    year: "2025",
  },
  {
    eraKey: "STYLE",
    label: "STYLE",
    image: "/images/heartsflix/era-style.webp",
    year: "2025",
  },
  {
    eraKey: "The Chase",
    label: "The Chase",
    image: "/images/heartsflix/era-the-chase.webp",
    year: "2025",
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
    href: "/watch/series/bh2nd",
    badge: "BH2ND",
  },
  {
    id: "new-bh2nd-2",
    title: "Backstage Moments",
    image: "/images/heartsflix/new-daily-bh2nd-2.webp",
    href: "/watch/series/bh2nd",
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
    href: "/watch/search?q=variety",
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
    href: "/watch/series/stages-specials",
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
    subtitleId: "Poster resmi serial, dokumenter, dan konten spesial",
    subtitleEn: "Series posters, behind-the-scenes, and special shows",
    items: [
      { id: "orig-hc", title: "Hearts Chase", image: "/images/heartsflix/orig-hearts-chase.webp", href: "/watch/series/hearts-chase" },
      { id: "orig-dsh", title: "Dul, Set, Hatuha", image: "/images/heartsflix/orig-dul-set-hatuha.webp", href: "/watch/series/two-three-h2h" },
      { id: "orig-ch", title: "Crunchy Hearts", image: "/images/heartsflix/orig-crunchy-hearts.webp", href: "/watch/series/crunchy-hearts" },
      { id: "orig-sd", title: "S2cret Diary", image: "/images/heartsflix/orig-s2cret-diary.webp", href: "/watch/series/s2cret-diary" },
      { id: "orig-pb", title: "Production BH2ND", image: "/images/heartsflix/orig-production-bh2nd.webp", href: "/watch/series/bh2nd" },
      { id: "orig-db", title: "Daily BH2ND", image: "/images/heartsflix/orig-daily-bh2nd.webp", href: "/watch/series/bh2nd" },
      { id: "orig-vl", title: "Vlogs", image: "/images/heartsflix/orig-vlogs.webp", href: "/watch/series/solo-unit-vlogs" },
      { id: "orig-ch2h", title: "Chat Hearts2Hearts", image: "/images/heartsflix/orig-chat-h2h.webp", href: "/watch/search?q=chat" },
      { id: "orig-ch2hb", title: "Chat H2H Behind", image: "/images/heartsflix/orig-chat-h2h-behind.webp", href: "/watch/series/bh2nd" },
      { id: "orig-pl", title: "H2H Plushies", image: "/images/heartsflix/orig-plushies.webp", href: "/watch/search?q=plush" },
      { id: "orig-dw", title: "The Devil Wears H2H", image: "/images/heartsflix/orig-devil-wears-h2h.webp", href: "/watch/search?q=devil" },
      { id: "orig-cg", title: "Clean Girls' Night in LA", image: "/images/heartsflix/orig-clean-girls-la.webp", href: "/watch/search?q=LA" },
      { id: "orig-g1", title: "Gal to Gal 1", image: "/images/heartsflix/orig-gal-to-gal-1.webp", href: "/watch/search?q=gal" },
      { id: "orig-g2", title: "Gal to Gal 2", image: "/images/heartsflix/orig-gal-to-gal-2.webp", href: "/watch/search?q=gal" },
      { id: "orig-hp", title: "Random Hot Pot Challenge", image: "/images/heartsflix/orig-hot-pot.webp", href: "/watch/search?q=hot" },
      { id: "orig-gg", title: "GossipGirl", image: "/images/heartsflix/orig-gossip-girl.webp", href: "/watch/search?q=gossip" },
      { id: "orig-bw", title: "Bowling", image: "/images/heartsflix/orig-bowling.webp", href: "/watch/search?q=bowling" },
      { id: "orig-pod", title: "HeartsPod", image: "/images/heartsflix/orig-heartspod.webp", href: "/watch/search?q=pod" },
    ],
  },
  {
    id: "variety",
    titleId: "Variety & Tamu",
    titleEn: "Variety Shows",
    subtitleId: "Penampilan variety, radio, dan acara tamu",
    subtitleEn: "Guest appearances, radio shows, and variety specials",
    items: [
      { id: "var-solo", title: "Solo Variety", image: "/images/heartsflix/var-solo-variety.webp", href: "/watch/search?q=variety" },
      { id: "var-guest", title: "Guest Variety", image: "/images/heartsflix/var-guest-variety.webp", href: "/watch/search?q=guest" },
      { id: "var-ir", title: "Interviews & Radio", image: "/images/heartsflix/var-interviews-radio.webp", href: "/watch/indonesia" },
      { id: "var-sb", title: "Sumbakkokjil 2", image: "/images/heartsflix/var-sumbakkokjil2.webp", href: "/watch/search?q=sumbak" },
      { id: "var-it", title: "IdolsTable", image: "/images/heartsflix/var-idolstable.webp", href: "/watch/search?q=idol" },
      { id: "var-as", title: "Amazing Saturday", image: "/images/heartsflix/var-amazing-saturday.webp", href: "/watch/search?q=amazing" },
      { id: "var-mm", title: "Men On A Mission", image: "/images/heartsflix/var-men-on-a-mission.webp", href: "/watch/search?q=knowing" },
      { id: "var-is", title: "ISAC 2025", image: "/images/heartsflix/var-isac-2025.webp", href: "/watch/search?q=isac" },
    ],
  },
  {
    id: "performances",
    titleId: "Panggung & Performa",
    titleEn: "Performances",
    subtitleId: "Award show, Studio Choom, Dance Practice, dan panggung live",
    subtitleEn: "Awards, Studio Choom, dance practices, and live stages",
    items: [
      { id: "perf-aw", title: "Awards & Festivals", image: "/images/heartsflix/perf-awards-festival.webp", href: "/watch/series/stages-specials" },
      { id: "perf-dp", title: "Dance Practice", image: "/images/heartsflix/perf-dance-practice.webp", href: "/watch/search?q=dance+practice" },
      { id: "perf-sc", title: "Studio Choom", image: "/images/heartsflix/perf-studio-choom.webp", href: "/watch/search?q=choom" },
      { id: "perf-m2", title: "M2 Productions", image: "/images/heartsflix/perf-m2-productions.webp", href: "/watch/search?q=m2" },
      { id: "perf-ft", title: "The First Take", image: "/images/heartsflix/perf-the-first-take.webp", href: "/watch/search?q=first+take" },
      { id: "perf-ots", title: "On The Spot", image: "/images/heartsflix/perf-on-the-spot.webp", href: "/watch/search?q=spot" },
      { id: "perf-coh", title: "Chase Our Hearts", image: "/images/heartsflix/perf-chase-our-hearts.webp", href: "/watch/series/stages-specials" },
    ],
  },
  {
    id: "music-shows",
    titleId: "Panggung Music Show",
    titleEn: "Music Show Archive",
    subtitleId: "Koleksi panggung musik dari debut sampai Iconic Heart",
    subtitleEn: "Music show stages from debut through Iconic Heart",
    items: [
      { id: "ms-ih", title: "Iconic Heart (KR)", image: "/images/heartsflix/ms-iconic-heart-kr.webp", href: "/watch/search?q=iconic+heart" },
      { id: "ms-15", title: "15-Love", image: "/images/heartsflix/ms-15-love.webp", href: "/watch/search?q=15-love" },
      { id: "ms-lt", title: "Lemon Tang", image: "/images/heartsflix/ms-lemon-tang.webp", href: "/watch/search?q=lemon+tang" },
      { id: "ms-rd", title: "RUDE!", image: "/images/heartsflix/ms-rude.webp", href: "/watch/search?q=rude" },
      { id: "ms-fc", title: "FOCUS", image: "/images/heartsflix/ms-focus.webp", href: "/watch/search?q=focus" },
      { id: "ms-pp", title: "Pretty Please", image: "/images/heartsflix/ms-pretty-please.webp", href: "/watch/search?q=pretty+please" },
      { id: "ms-st", title: "STYLE", image: "/images/heartsflix/ms-style.webp", href: "/watch/search?q=style" },
      { id: "ms-tc", title: "The Chase", image: "/images/heartsflix/ms-the-chase.webp", href: "/watch/search?q=the+chase" },
    ],
  },
  {
    id: "misc",
    titleId: "Lainnya",
    titleEn: "Miscellaneous",
    subtitleId: "Music Video, Weverse Live, trailer, dan panduan fanchant",
    subtitleEn: "Music videos, Weverse lives, trailers, and cheering guides",
    items: [
      { id: "misc-mv", title: "Music Videos", image: "/images/heartsflix/misc-music-videos.webp", href: "/watch/search?q=mv" },
      { id: "misc-wv", title: "Weverse Live", image: "/images/heartsflix/misc-weverse-live.webp", href: "/watch/search?q=live" },
      { id: "misc-tr", title: "Trailer & Mood Sampler", image: "/images/heartsflix/misc-trailer-sampler.webp", href: "/watch/search?q=trailer" },
      { id: "misc-cg", title: "Cheering Guide", image: "/images/heartsflix/misc-cheering-guide.webp", href: "/music" },
    ],
  },
];
