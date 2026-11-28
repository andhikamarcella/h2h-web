export interface OfficialDestination {
  id: string;
  name: string;
  handle: string;
  url: string;
  category: "Social" | "Official" | "Community" | "Shop";
  description: string;
  accentGradient: string;
  embedSupported: boolean;
}

export const OFFICIAL_DESTINATIONS: OfficialDestination[] = [
  {
    id: "youtube",
    name: "YouTube",
    handle: "@hearts2hearts.official",
    url: "https://www.youtube.com/@hearts2hearts.official",
    category: "Social",
    description: "Official music videos, performance films, Shorts, and member vlogs.",
    accentGradient: "from-rose-400 to-red-500",
    embedSupported: true,
  },
  {
    id: "weverse",
    name: "Weverse",
    handle: "hearts2hearts",
    url: "https://weverse.io/hearts2hearts",
    category: "Community",
    description: "Official S2U fan community, announcements, media, and tour notices.",
    accentGradient: "from-emerald-400 to-teal-500",
    embedSupported: false,
  },
  {
    id: "instagram",
    name: "Instagram",
    handle: "@hearts2hearts",
    url: "https://www.instagram.com/hearts2hearts/",
    category: "Social",
    description: "Concept photography, behind-the-scenes carousels, and Reels.",
    accentGradient: "from-pink-400 via-fuchsia-400 to-amber-300",
    embedSupported: true,
  },
  {
    id: "tiktok",
    name: "TikTok",
    handle: "@hearts2hearts",
    url: "https://www.tiktok.com/@hearts2hearts",
    category: "Social",
    description: "Dance challenges, Lemon Tang clips, and playful member shorts.",
    accentGradient: "from-cyan-400 via-sky-500 to-pink-500",
    embedSupported: true,
  },
  {
    id: "x",
    name: "X (Twitter)",
    handle: "@Hearts2Hearts",
    url: "https://x.com/hearts2hearts",
    category: "Social",
    description: "Real-time comeback teasers, schedule alerts, and award updates.",
    accentGradient: "from-sky-400 to-indigo-500",
    embedSupported: false,
  },
  {
    id: "facebook",
    name: "Facebook",
    handle: "hearts2heartsH2H",
    url: "https://www.facebook.com/hearts2heartsH2H",
    category: "Social",
    description: "Official photo albums, teasers, and global announcements.",
    accentGradient: "from-blue-400 to-blue-600",
    embedSupported: false,
  },
  {
    id: "x-jp",
    name: "X (Japan Official)",
    handle: "@Hearts2HeartsJP",
    url: "https://x.com/Hearts2HeartsJP",
    category: "Official",
    description: "Official Japanese updates, ICONIC HEART release notices, and Japan schedule alerts.",
    accentGradient: "from-cyan-400 to-sky-600",
    embedSupported: false,
  },
  {
    id: "line-jp",
    name: "LINE (Japan Official)",
    handle: "hearts2hearts_jp",
    url: "https://page.line.me/hearts2hearts_jp",
    category: "Official",
    description: "Official Hearts2Hearts Japan LINE channel.",
    accentGradient: "from-emerald-400 to-green-500",
    embedSupported: false,
  },
  {
    id: "japan-official",
    name: "Hearts2Hearts Japan Official",
    handle: "hearts2heartsofficial.jp",
    url: "https://hearts2heartsofficial.jp/",
    category: "Official",
    description: "Official Japanese portal for profiles, discography, and Japan releases.",
    accentGradient: "from-sky-300 to-violet-400",
    embedSupported: false,
  },
  {
    id: "sm-artist",
    name: "SM Entertainment Profile",
    handle: "smentertainment.com",
    url: "https://www.smentertainment.com/artist/hearts2hearts/",
    category: "Official",
    description: "Official SM Entertainment artist biography and press profile.",
    accentGradient: "from-pink-300 to-sky-400",
    embedSupported: false,
  },
];

export const OFFICIAL_RESOURCES = [
  { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
  { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
  { label: "Official Discography", url: "https://hearts2heartsofficial.jp/discography/" },
  { label: "SMTOWN Global Shop", url: "https://global.shop.smtown.com/collections/hearts2hearts" },
  { label: "SMTOWN Japan Store", url: "https://shop-smtown.jp/category/hearts2hearts" },
  { label: "H2H Calendar", url: "https://h2hcalendar.com/" },
  { label: "Weverse Community", url: "https://weverse.io/hearts2hearts" },
  { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
];
