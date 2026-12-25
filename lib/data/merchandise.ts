export interface MerchProduct {
  id: string;
  name: string;
  category: "Albums" | "Fanlights" | "Photobooks" | "Collectibles" | "Japan Exclusives";
  storeName: "SMTOWN Global Shop" | "SMTOWN Official Online Store (Japan)";
  description: string;
  verifiedSpecs: string[];
  shopUrl: string;
  accentGradient: string;
  badgeText: string;
  previewImage?: string;
}

export interface BrandCollab {
  id: string;
  brand: string;
  category: string;
  year: string;
  description: { id: string; en: string };
  accentGradient: string;
  bh2ndVideoId?: string;
}

export const BRAND_COLLABS: BrandCollab[] = [
  {
    id: "mega-mgc-coffee",
    brand: "Mega MGC Coffee",
    category: "F&B Campaign",
    year: "2025",
    description: {
      id: "Kampanye musiman penuh warna bersama jaringan kopi populer Korea Selatan, lengkap dengan BH2ND pemotretan.",
      en: "Bright seasonal campaign with South Korea's popular coffee chain, accompanied by an official BH2ND photoshoot.",
    },
    accentGradient: "from-yellow-200 via-amber-100 to-white",
    bh2ndVideoId: "fSC4oEjOFn4",
  },
  {
    id: "musinsa",
    brand: "MUSINSA",
    category: "Fashion & Pop-up",
    year: "2025–2026",
    description: {
      id: "Kolaborasi fashion & pop-up resmi MUSINSA termasuk edisi spesial era 'Lemon Tang'.",
      en: "Official fashion lookbook & pop-up collaboration including the 'Lemon Tang' era showcase.",
    },
    accentGradient: "from-slate-200 via-sky-100 to-white",
    bh2ndVideoId: "X8MNYapJmro",
  },
  {
    id: "converse-korea",
    brand: "Converse Korea",
    category: "Footwear & Lifestyle",
    year: "2025–2026",
    description: {
      id: "Pemotretan bergaya street-youth bersama Converse Korea yang menonjolkan energi delapan member.",
      en: "Street-youth footwear campaign with Converse Korea spotlighting the group's fresh style.",
    },
    accentGradient: "from-indigo-100 via-sky-100 to-white",
  },
  {
    id: "scarlett",
    brand: "Scarlett",
    category: "Beauty (Indonesia)",
    year: "2025–2026",
    description: {
      id: "Kolaborasi kecantikan bersama brand asal Indonesia Scarlett yang disambut antusias oleh S2U.",
      en: "Beauty campaign collaboration with leading Indonesian brand Scarlett, beloved by S2U.",
    },
    accentGradient: "from-pink-200 via-rose-100 to-white",
  },
  {
    id: "barenbliss",
    brand: "Barenbliss",
    category: "K-Beauty",
    year: "2025–2026",
    description: {
      id: "Kampanye lip & makeup bernuansa ceria dan ringan selaras dengan estetika pastel H2H.",
      en: "Playful lip and beauty campaign matching Hearts2Hearts' radiant pastel aesthetic.",
    },
    accentGradient: "from-rose-200 via-amber-50 to-white",
  },
  {
    id: "2an-korea",
    brand: "2aN Korea",
    category: "K-Beauty",
    year: "2025–2026",
    description: {
      id: "Kolaborasi kosmetik modern bersama 2aN Korea yang menonjolkan nuansa segar para member.",
      en: "Modern cosmetics lookbook collaboration with Korean beauty brand 2aN.",
    },
    accentGradient: "from-violet-100 via-pink-100 to-white",
  },
  {
    id: "heartsping",
    brand: "Heartsping (Catch! Teenieping)",
    category: "Character Collab & OST",
    year: "2026",
    description: {
      id: "Kolaborasi karakter menggemaskan sekaligus OST 'Candy Box Lover' (Oktober 2026).",
      en: "Adorable character collaboration paired with the OST single 'Candy Box Lover' (Oct 2026).",
    },
    accentGradient: "from-pink-200 via-yellow-100 to-sky-100",
  },
];

export const OFFICIAL_SHOPS = [
  {
    name: "SMTOWN Global Shop",
    region: "Global Shipping (Hanteo / Circle / Billboard)",
    url: "https://global.shop.smtown.com/collections/hearts2hearts",
    description: "Official global storefront for Hearts2Hearts albums, photobooks, fanlights, and tour MD.",
  },
  {
    name: "SMTOWN Official Online Store (Japan)",
    region: "Japan Official Goods",
    url: "https://shop-smtown.jp/category/hearts2hearts",
    description: "Official Japanese merchandise storefront for Japan singles, READY! S2U goods, and fanlight accessories.",
  },
];

export const MERCH_ITEMS: MerchProduct[] = [
  {
    id: "official-fanlight",
    name: "Hearts2Hearts Official Fanlight",
    category: "Fanlights",
    storeName: "SMTOWN Global Shop",
    description:
      "Clean white and baby-blue clover-inspired official fanlight bearing the H2H emblem, complete with strap and member photocard set.",
    verifiedSpecs: ["White & Baby Blue design", "Includes strap", "Includes member photocard set"],
    shopUrl: "https://global.shop.smtown.com/collections/hearts2hearts",
    accentGradient: "from-sky-200 via-white to-blue-100",
    badgeText: "Official Lightstick",
  },
  {
    id: "lemon-tang-photobook",
    name: "The 2nd Mini Album 'Lemon Tang' (Photobook Ver.)",
    category: "Albums",
    storeName: "SMTOWN Global Shop",
    description:
      "Available in Lemon Sun Ver. and Lemon Beach Ver., packed with an ~88–100p photobook, CD-R, folded poster, postcard, group photocard & random member photocard.",
    verifiedSpecs: ["Lemon Sun & Lemon Beach versions", "Photobook + CD-R", "Random 1 of 8 member photocards"],
    shopUrl: "https://global.shop.smtown.com/collections/hearts2hearts",
    accentGradient: "from-yellow-200 via-lime-100 to-sky-100",
    badgeText: "2nd Mini Album",
    previewImage: "https://i.ytimg.com/vi/1VqxWNwgf5Q/maxresdefault.jpg",
  },
  {
    id: "lemon-tang-summer-kit",
    name: "'Lemon Tang' Summer Kit & Keyring Ver.",
    category: "Collectibles",
    storeName: "SMTOWN Global Shop",
    description:
      "Special tactile summer edition and keyring collectible of the 2nd Mini Album crafted for S2U collectors with bright Okinawa citrus themes.",
    verifiedSpecs: ["Limited Summer Kit / Keyring packaging", "Counts toward official charts"],
    shopUrl: "https://global.shop.smtown.com/collections/hearts2hearts",
    accentGradient: "from-amber-200 via-yellow-100 to-pink-100",
    badgeText: "Summer Edition",
    previewImage: "https://i.ytimg.com/vi/SJFnAQf8-D4/maxresdefault.jpg",
  },
  {
    id: "iconic-heart-jp",
    name: "Japan 1st Single 'ICONIC HEART' (Editions A–D / Regular)",
    category: "Japan Exclusives",
    storeName: "SMTOWN Official Online Store (Japan)",
    description:
      "Official Japanese debut single available across UNIVERSAL MUSIC STORE Limited Edition, First Limited Editions A–D, and Regular Edition.",
    verifiedSpecs: ["Includes ICONIC HEART + JP versions", "Multiple collector covers"],
    shopUrl: "https://shop-smtown.jp/category/hearts2hearts",
    accentGradient: "from-pink-200 via-sky-100 to-lavender-100",
    badgeText: "Japan Debut",
    previewImage: "https://i.ytimg.com/vi/chl0R8C4NJ8/maxresdefault.jpg",
  },
  {
    id: "focus-mini-album",
    name: "The 1st Mini Album 'FOCUS'",
    category: "Albums",
    storeName: "SMTOWN Global Shop",
    description:
      "Hearts2Hearts' 6-track debut EP featuring 'FOCUS', 'Pretty Please', and physical edition bonus track 'STYLE'.",
    verifiedSpecs: ["6 tracks including STYLE bonus", "Official photobook & photocard inclusions"],
    shopUrl: "https://global.shop.smtown.com/collections/hearts2hearts",
    accentGradient: "from-indigo-200 via-sky-100 to-cyan-100",
    badgeText: "1st Mini Album",
    previewImage: "https://i.ytimg.com/vi/Ur7aK4FvK-U/maxresdefault.jpg",
  },
  {
    id: "ready-s2u-md",
    name: "READY! S2U & Fan Event Collectibles",
    category: "Collectibles",
    storeName: "SMTOWN Official Online Store (Japan)",
    description:
      "Official fan event goods including mini fanlight keyrings, trading card packs, and commemorative accessories.",
    verifiedSpecs: ["Mini fanlight keyrings", "Official trading cards & apparel"],
    shopUrl: "https://shop-smtown.jp/category/hearts2hearts",
    accentGradient: "from-emerald-100 via-sky-100 to-yellow-100",
    badgeText: "Japan Official MD",
  },
];
