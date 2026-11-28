export interface GalleryItem {
  id: string;
  title: string;
  category: "MV Still" | "Performance" | "Photocard Frame" | "Concept Frame";
  era: string;
  member: string; // "Group" or member slug
  imageUrl?: string;
  youtubeUrl?: string;
  sourceLabel: string;
  sourceUrl: string;
  licenseNote: string;
  caption: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "mv-lemon-tang",
    title: "Lemon Tang — Official MV Thumbnail",
    category: "MV Still",
    era: "Lemon Tang",
    member: "Group",
    imageUrl: "https://i.ytimg.com/vi/1VqxWNwgf5Q/maxresdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=1VqxWNwgf5Q",
    sourceLabel: "SMTOWN Official YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=1VqxWNwgf5Q",
    licenseNote: "Official YouTube video preview frame — view only (download disabled).",
    caption: "Sun-kissed Okinawa citrus visuals from the 2nd Mini Album title track.",
  },
  {
    id: "mv-iconic-heart",
    title: "ICONIC HEART — Official MV Thumbnail",
    category: "MV Still",
    era: "ICONIC HEART",
    member: "Group",
    imageUrl: "https://i.ytimg.com/vi/chl0R8C4NJ8/maxresdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=chl0R8C4NJ8",
    sourceLabel: "SMTOWN Official YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=chl0R8C4NJ8",
    licenseNote: "Official YouTube video preview frame — view only (download disabled).",
    caption: "Hearts2Hearts' bright Japan 1st Single visual world.",
  },
  {
    id: "mv-rude",
    title: "RUDE! — Official MV Thumbnail",
    category: "MV Still",
    era: "RUDE!",
    member: "Group",
    imageUrl: "https://i.ytimg.com/vi/F7sGJVUrkjQ/maxresdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=F7sGJVUrkjQ",
    sourceLabel: "SMTOWN Official YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=F7sGJVUrkjQ",
    licenseNote: "Official YouTube video preview frame — view only (download disabled).",
    caption: "Bold 2026 single visual frame from SMTOWN.",
  },
  {
    id: "mv-focus",
    title: "FOCUS — Official MV Thumbnail",
    category: "MV Still",
    era: "FOCUS",
    member: "Group",
    imageUrl: "https://i.ytimg.com/vi/Ur7aK4FvK-U/maxresdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=Ur7aK4FvK-U",
    sourceLabel: "SMTOWN Official YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=Ur7aK4FvK-U",
    licenseNote: "Official YouTube video preview frame — view only (download disabled).",
    caption: "First Mini Album 'FOCUS' sleek geometric stage mood.",
  },
  {
    id: "mv-pretty-please",
    title: "Pretty Please — Official MV Thumbnail",
    category: "MV Still",
    era: "FOCUS",
    member: "Group",
    imageUrl: "https://i.ytimg.com/vi/ufwB9Uja_wM/maxresdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=ufwB9Uja_wM",
    sourceLabel: "SMTOWN Official YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=ufwB9Uja_wM",
    licenseNote: "Official YouTube video preview frame — view only (download disabled).",
    caption: "Pre-release pastel storybook music video preview.",
  },
  {
    id: "mv-style",
    title: "STYLE — Official MV Thumbnail",
    category: "MV Still",
    era: "STYLE",
    member: "Group",
    imageUrl: "https://i.ytimg.com/vi/n7kFRxFIPrI/maxresdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=n7kFRxFIPrI",
    sourceLabel: "SMTOWN Official YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=n7kFRxFIPrI",
    licenseNote: "Official YouTube video preview frame — view only (download disabled).",
    caption: "Breezy June 2025 summer digital single aesthetic.",
  },
  {
    id: "mv-the-chase",
    title: "The Chase — Official Debut MV Thumbnail",
    category: "MV Still",
    era: "The Chase",
    member: "Group",
    imageUrl: "https://i.ytimg.com/vi/kxUA2wwYiME/maxresdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=kxUA2wwYiME",
    sourceLabel: "SMTOWN Official YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=kxUA2wwYiME",
    licenseNote: "Official YouTube video preview frame — view only (download disabled).",
    caption: "February 24, 2025 debut milestone visual.",
  },
  {
    id: "perf-the-chase",
    title: "The Chase — Official Performance Video",
    category: "Performance",
    era: "The Chase",
    member: "Group",
    imageUrl: "https://i.ytimg.com/vi/GtPPT-qSXj8/maxresdefault.jpg",
    youtubeUrl: "https://www.youtube.com/watch?v=GtPPT-qSXj8",
    sourceLabel: "Hearts2Hearts Official YouTube",
    sourceUrl: "https://www.youtube.com/watch?v=GtPPT-qSXj8",
    licenseNote: "Official YouTube performance preview — view only.",
    caption: "Synchronized 8-member debut choreography spotlight.",
  },
];
