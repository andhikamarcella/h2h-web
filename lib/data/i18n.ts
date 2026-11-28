export type SupportedLang = "auto" | "en" | "id" | "ko" | "ja" | "zh" | "es" | "fr";

export const LANGUAGE_OPTIONS: { code: SupportedLang; label: string; native: string; flag: string }[] = [
  { code: "auto", label: "Auto Detect", native: "Auto", flag: "🌐" },
  { code: "en", label: "English", native: "English", flag: "🇺🇸" },
  { code: "id", label: "Indonesian", native: "Bahasa Indonesia", flag: "🇮🇩" },
  { code: "ko", label: "Korean", native: "한국어", flag: "🇰🇷" },
  { code: "ja", label: "Japanese", native: "日本語", flag: "🇯🇵" },
  { code: "zh", label: "Chinese", native: "中文", flag: "🇨🇳" },
  { code: "es", label: "Spanish", native: "Español", flag: "🇪🇸" },
  { code: "fr", label: "French", native: "Français", flag: "🇫🇷" },
];

export interface UIStrings {
  nav: {
    home: string;
    members: string;
    music: string;
    gallery: string;
    schedule: string;
    community: string;
    ai: string;
    socials: string;
    merchandise: string;
  };
  heroCtaExplore: string;
  heroCtaAi: string;
  tagline: string;
}

const DEFAULT_EN: UIStrings = {
  nav: {
    home: "Home",
    members: "Members",
    music: "Music",
    gallery: "Gallery",
    schedule: "Schedule",
    community: "Community",
    ai: "AI Companion",
    socials: "Socials",
    merchandise: "Merchandise",
  },
  heroCtaExplore: "Explore Discography",
  heroCtaAi: "Talk to H2H AI",
  tagline: "EIGHT HEARTS. ONE UNIVERSE. INFINITE CONNECTIONS.",
};

export const UI_TRANSLATIONS: Record<SupportedLang, UIStrings> = {
  auto: DEFAULT_EN,
  en: DEFAULT_EN,
  id: {
    nav: {
      home: "Beranda",
      members: "Anggota",
      music: "Musik",
      gallery: "Galeri",
      schedule: "Jadwal",
      community: "Komunitas",
      ai: "Teman AI",
      socials: "Sosial",
      merchandise: "Merch",
    },
    heroCtaExplore: "Jelajahi Diskografi",
    heroCtaAi: "Ngobrol dengan AI H2H",
    tagline: "DELAPAN HATI. SATU SEMESTA. KONEKSI TANPA BATAS.",
  },
  ko: {
    nav: {
      home: "홈",
      members: "멤버",
      music: "음악",
      gallery: "갤러리",
      schedule: "스케줄",
      community: "커뮤니티",
      ai: "AI 컴패니언",
      socials: "소셜",
      merchandise: "굿즈",
    },
    heroCtaExplore: "디스코그래피 보기",
    heroCtaAi: "H2H AI와 대화하기",
    tagline: "여덟 개의 마음. 하나의 우주. 무한한 연결.",
  },
  ja: {
    nav: {
      home: "ホーム",
      members: "メンバー",
      music: "音楽",
      gallery: "ギャラリー",
      schedule: "スケジュール",
      community: "コミュニティ",
      ai: "AIコンパニオン",
      socials: "SNS",
      merchandise: "グッズ",
    },
    heroCtaExplore: "ディスコグラフィー",
    heroCtaAi: "H2H AIと話す",
    tagline: "8つの心。ひとつの宇宙。無限のつながり。",
  },
  zh: {
    nav: {
      home: "首页",
      members: "成员",
      music: "音乐",
      gallery: "图库",
      schedule: "日程",
      community: "社区",
      ai: "AI 伙伴",
      socials: "社交",
      merchandise: "周边",
    },
    heroCtaExplore: "探索音乐作品",
    heroCtaAi: "与 H2H AI 对话",
    tagline: "八颗心，同一个宇宙，无限连接。",
  },
  es: {
    nav: {
      home: "Inicio",
      members: "Miembros",
      music: "Música",
      gallery: "Galería",
      schedule: "Calendario",
      community: "Comunidad",
      ai: "IA Compañera",
      socials: "Redes",
      merchandise: "Tienda",
    },
    heroCtaExplore: "Explorar Discografía",
    heroCtaAi: "Hablar con H2H IA",
    tagline: "OCHO CORAZONES. UN UNIVERSO. CONEXIONES INFINITAS.",
  },
  fr: {
    nav: {
      home: "Accueil",
      members: "Membres",
      music: "Musique",
      gallery: "Galerie",
      schedule: "Calendrier",
      community: "Communauté",
      ai: "Compagnon IA",
      socials: "Réseaux",
      merchandise: "Boutique",
    },
    heroCtaExplore: "Explorer la Discographie",
    heroCtaAi: "Parler à H2H IA",
    tagline: "HUIT CŒURS. UN UNIVERS. DES CONNEXIONS INFINIES.",
  },
};
