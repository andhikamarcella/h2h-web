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
    previewImage: "https://hearts2heartsofficial.jp/assets/img/lemon-tang-photobook-single.jpg?v=20457012",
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
    previewImage: "https://hearts2heartsofficial.jp/assets/img/lemon-tang-keyring.jpg?v=20457012",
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
    previewImage: "https://hearts2heartsofficial.jp/assets/img/iconic-heart-regular.jpg?v=20457012",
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
