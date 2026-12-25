export interface CuratedShelfItem {
  id: string;
  title: string | { id: string; en: string };
  originalTitle?: string;
  channel?: string;
  releaseDate?: string;
  year?: number;
  era: string;
  duration?: string;
  durationMinutes?: number;
  location?: string;
  platform?: string;
  isExternalPlatform?: boolean;
  isIndonesiaCollab?: boolean;
  featuredMembers: string[];
  tags: string[];
  subtitles: string[];
  description?: { id: string; en: string };
  youtubeId?: string;
  watchUrl?: string;
}

export interface CuratedShelf {
  id: string;
  title: { id: string; en: string };
  subtitle: { id: string; en: string };
  items: CuratedShelfItem[];
}

export const CURATED_HEARTFLIX_SHELVES: CuratedShelf[] = [
  {
    id: "reality-and-web-shows",
    title: {
      id: "Reality & Web Show Resmi",
      en: "Official Reality & Web Shows",
    },
    subtitle: {
      id: "Serial utama Hearts2Hearts di platform TV & streaming",
      en: "Flagship Hearts2Hearts series on TV & streaming platforms",
    },
    items: [
      {
        id: "iconic-power-race",
        title: "Iconic Power Race",
        year: 2026,
        era: "ICONIC HEART",
        platform: "Web Show",
        isExternalPlatform: false,
        featuredMembers: ["all"],
        tags: ["Reality", "Game Show", "Running Man Style"],
        subtitles: ["EN", "ID"],
        description: {
          id: "Web show penuh aksi dan misi seru yang terinspirasi dari format permainan Running Man.",
          en: "Action-packed web variety show inspired by the classic Running Man game format.",
        },
        youtubeId: "J3jGBOMU7oU",
      },
      {
        id: "chat-hearts2hearts",
        title: "Chat Hearts2Hearts",
        releaseDate: "2025-03-26",
        year: 2025,
        era: "The Chase",
        platform: "Wavve / KOCOWA+ / Mnet",
        isExternalPlatform: true,
        featuredMembers: ["all"],
        tags: ["First Reality Show", "Starter Pack", "6-Week Series"],
        subtitles: ["EN"],
        description: {
          id: "Reality show perdana Hearts2Hearts yang tayang mingguan selama 6 minggu, wajib tonton untuk S2U baru.",
          en: "Hearts2Hearts' debut reality-variety series airing weekly for six weeks—essential viewing for new S2U.",
        },
        youtubeId: "q-uF3WtQWow",
        watchUrl: "https://www.kocowa.com/en_us/search/Chat%20Hearts2Hearts",
      },
    ],
  },
  {
    id: "holiday-vlogs-2026",
    title: {
      id: "Holiday Vlogs 2026",
      en: "Holiday Vlogs 2026",
    },
    subtitle: {
      id: "Vlog liburan spesial member bersama keluarga di penghujung 2026",
      en: "Special late-2026 family travel vlogs from the members",
    },
    items: [
      {
        id: "vlog-ian-carmen-bali-2026",
        title: {
          id: "Liburan Keluarga Pertama Ian di Bali (bareng Carmen)",
          en: "Ian's First Family Trip to Bali (w. Carmen)",
        },
        originalTitle: "[vlog] 인생 첫 발리 가족여행! (w.르멘핑) | 이안에 너 있다",
        releaseDate: "2026-12-07",
        era: "ICONIC HEART",
        duration: "30:33",
        durationMinutes: 31,
        location: "Bali, Indonesia",
        isIndonesiaCollab: true,
        featuredMembers: ["ian", "carmen"],
        tags: ["Holiday Vlog", "Bali", "Indonesia", "Family Trip"],
        subtitles: ["CC", "EN"],
        description: {
          id: "Berenang malam, makan seafood, bakar jagung, olahraga air, hingga room tour rumah Carmen di Bali.",
          en: "Night swimming, seafood dinner, grilled corn, water sports, self-makeup, and a home room tour in Bali.",
        },
        youtubeId: "gQnB2BABrqI",
      },
      {
        id: "vlog-carmen-ian-bali-2026",
        title: {
          id: "Selamat Makan! Liburan Bali Carmen bareng Ian",
          en: "Carmen's Bali Food & Safari Vlog (w. Ian) | I'M A BALI GIRL",
        },
        originalTitle: "[vlog] Selamat makan! 먹고 놀고 또 먹는 발리 (w.이안) | I'M A BALI GIRL",
        releaseDate: "2026-12-10",
        era: "ICONIC HEART",
        duration: "24:00",
        durationMinutes: 24,
        location: "Bali, Indonesia",
        isIndonesiaCollab: true,
        featuredMembers: ["carmen", "ian"],
        tags: ["Holiday Vlog", "Bali", "Indonesia", "Carmen Focus"],
        subtitles: ["CC", "EN"],
        description: {
          id: "Berkuda pertama kali, mencoba busana adat Bali, makan masakan rumah, tur safari, dan berenang malam bersama Ian.",
          en: "First horseback ride, traditional Balinese outfits, home-cooked dinner, safari tour, and night swimming with Ian.",
        },
        youtubeId: "dmArJemQLaM",
      },
      {
        id: "vlog-stella-kyoto-2026",
        title: {
          id: "Vlog Liburan Kyoto Stella bersama Orang Tua",
          en: "Stella's Kyoto Trip with Parents | Twinkle Little STELLA",
        },
        originalTitle: "[vlog] 부모님과 교토 여행 브이로그 | Twinkle Little STELLA",
        releaseDate: "2026-12-03",
        era: "ICONIC HEART",
        duration: "16:24",
        durationMinutes: 16,
        location: "Kyoto, Japan",
        featuredMembers: ["stella"],
        tags: ["Holiday Vlog", "Kyoto", "Family Trip"],
        subtitles: ["CC", "EN"],
        description: {
          id: "Kafe matcha, fine dining, rutinitas kardio gym, sampai cerita masa kecil bareng sepupu di rumah.",
          en: "Matcha cafe hopping, fine dining, cardio routine, and childhood stories with cousins.",
        },
        youtubeId: "UMecIfNn8PI",
      },
      {
        id: "vlog-yeon-jeju-2026",
        title: {
          id: "Vlog Liburan Jeju Ye-on bersama Ibu (EP.2)",
          en: "Ye-on's Jeju Island Trip with Mom | Bangga Bangga Ye-on EP.2",
        },
        originalTitle: "[vlog] 어머니와 제주도 여행 브이로그 | 방가방가예온이 EP.2",
        releaseDate: "2026-11-25",
        era: "ICONIC HEART",
        duration: "27:13",
        durationMinutes: 27,
        location: "Jeju Island, South Korea",
        featuredMembers: ["ye-on"],
        tags: ["Holiday Vlog", "Jeju", "Family Trip"],
        subtitles: ["CC", "EN"],
        description: {
          id: "Jadwal ketat per 5 menit, mukbang galchijorim, bertemu marmut, tur toko pernak-pernik, dan Pantai Woljeongri.",
          en: "5-minute tight itinerary, braised hairtail mukbang, meeting guinea pigs, prop shop tour, and Woljeongri Beach.",
        },
        youtubeId: "7bkcfXCRLrY",
      },
    ],
  },
  {
    id: "guest-variety-and-collabs",
    title: {
      id: "Guest Variety & Kolaborasi Pilihan",
      en: "Guest Variety & Featured Collabs",
    },
    subtitle: {
      id: "Penampilan viral di channel tamu, termasuk kolaborasi kreator Indonesia",
      en: "Viral guest appearances across YouTube, including Indonesian creator collabs",
    },
    items: [
      {
        id: "collab-id-irene-suwandi",
        title: "Giant Snakes & Ladders",
        channel: "Irene Suwandi",
        releaseDate: "2025-12-21",
        era: "FOCUS",
        duration: "23:42",
        durationMinutes: 24,
        isIndonesiaCollab: true,
        featuredMembers: ["all"],
        tags: ["Indonesia Collab", "Games", "Must Watch"],
        subtitles: ["EN", "ID"],
        description: {
          id: "Keseruan Hearts2Hearts bermain ular tangga raksasa bareng kreator Indonesia, Irene Suwandi.",
          en: "Hearts2Hearts play a chaotic giant snakes & ladders game with Indonesian creator Irene Suwandi.",
        },
        youtubeId: "tcSf_AgA2gg",
      },
      {
        id: "collab-id-afif-shadira",
        title: "Hearts2Hearts Play House",
        channel: "Afif Yulistian & Shadirafirdausi",
        releaseDate: "2026-01-30",
        era: "FOCUS",
        duration: "39:39",
        durationMinutes: 40,
        isIndonesiaCollab: true,
        featuredMembers: ["all"],
        tags: ["Indonesia Collab", "Variety", "Full Episode"],
        subtitles: ["ID"],
        description: {
          id: "Kolaborasi santai dan penuh tawa Hearts2Hearts bersama kreator Indonesia Afif Yulistian & Shadirafirdausi.",
          en: "Fun-filled variety collab with Indonesian creators Afif Yulistian & Shadirafirdausi.",
        },
        youtubeId: "sddu7aPxv6k",
      },
      {
        id: "guest-buzzfeed-american-foods",
        title: "Hearts2Hearts Tries American Foods For The First Time",
        channel: "BuzzFeed Celeb",
        releaseDate: "2026-06-18",
        era: "RUDE!",
        duration: "12:07",
        durationMinutes: 12,
        featuredMembers: ["all"],
        tags: ["Short on Time", "Food", "Global"],
        subtitles: ["EN"],
        youtubeId: "9o-MKtl4k80",
      },
      {
        id: "guest-dingo-mafia-dance",
        title: "Mafia Dance Apology",
        channel: "dingo music / dingo japan",
        releaseDate: "2026-03-05",
        era: "RUDE!",
        duration: "19:02",
        durationMinutes: 19,
        featuredMembers: ["all"],
        tags: ["Dance", "Mafia Game", "Comedy"],
        subtitles: ["EN"],
        youtubeId: "HaOUfosT_v8",
      },
      {
        id: "guest-halmyungsoo-ana-ian",
        title: "Gacha Date with A-na x Ian",
        channel: "할명수 (Halmyungsoo)",
        releaseDate: "2026-02-27",
        era: "RUDE!",
        duration: "17:57",
        durationMinutes: 18,
        featuredMembers: ["a-na", "ian"],
        tags: ["Unit", "Gacha", "Variety"],
        subtitles: ["EN"],
        youtubeId: "Ie8XeanwG6g",
      },
      {
        id: "guest-bada-lee-practice",
        title: "Synchronized Dance? 'One Day' Practice",
        channel: "바다 리 Bada Lee",
        releaseDate: "2026-02-26",
        era: "RUDE!",
        duration: "19:00",
        durationMinutes: 19,
        featuredMembers: ["all"],
        tags: ["Dance", "Behind the Scenes"],
        subtitles: ["EN"],
        youtubeId: "P8FDMruoUdg",
      },
      {
        id: "guest-kbs-random-play-dance",
        title: "EP.57-1 Random Play Dance 4:4 Battle",
        channel: "KBS Kpop",
        releaseDate: "2026-02-22",
        era: "RUDE!",
        duration: "45:30",
        durationMinutes: 46,
        featuredMembers: ["all"],
        tags: ["Dance", "Battle", "Long Watch"],
        subtitles: ["EN"],
        youtubeId: "jfZQtuXTJ4E",
      },
      {
        id: "guest-idol-human-theater-focus",
        title: "H2H Hair Control Tips",
        channel: "아이돌 인간극장 (Idol Human Theater)",
        releaseDate: "2025-10-25",
        era: "FOCUS",
        duration: "31:10",
        durationMinutes: 31,
        featuredMembers: ["all"],
        tags: ["Mockumentary", "Comedy"],
        subtitles: ["EN"],
        youtubeId: "VOcXrGqE1do",
      },
      {
        id: "guest-workman-curious",
        title: "Curious About Everything",
        channel: "워크맨-Workman",
        releaseDate: "2025-10-15",
        era: "Pretty Please",
        duration: "26:01",
        durationMinutes: 26,
        featuredMembers: ["all"],
        tags: ["Part-time Job", "Variety"],
        subtitles: ["EN"],
        youtubeId: "NvVBrNAjmRg",
      },
      {
        id: "guest-dingo-anonymous-chat",
        title: "Anonymous Chat Room Full of Laughter",
        channel: "딩고 뮤직 / dingo music",
        releaseDate: "2025-10-13",
        era: "Pretty Please",
        duration: "19:20",
        durationMinutes: 19,
        featuredMembers: ["all"],
        tags: ["Talk", "Comedy"],
        subtitles: ["EN"],
        youtubeId: "r8wSsCMpnZ8",
      },
      {
        id: "guest-hello82-hogwarts",
        title: "Hogwarts House Quiz",
        channel: "hello82",
        releaseDate: "2025-06-27",
        era: "STYLE",
        duration: "13:24",
        durationMinutes: 13,
        featuredMembers: ["all"],
        tags: ["Short on Time", "Quiz", "Global"],
        subtitles: ["EN"],
        youtubeId: "gfboEqd70B8",
      },
      {
        id: "guest-hyos-level-up",
        title: "SM's Variety Show 100th Day",
        channel: "효연의 레벨업 Hyo's Level Up",
        releaseDate: "2025-06-25",
        era: "STYLE",
        duration: "26:09",
        durationMinutes: 26,
        featuredMembers: ["all"],
        tags: ["SM Family", "Talk"],
        subtitles: ["EN"],
        youtubeId: "pf9j1V9zf_w",
      },
      {
        id: "guest-buzzfeed-uk-know-or-no",
        title: "Hearts2Hearts Play Know or No!",
        channel: "BuzzFeed UK",
        releaseDate: "2025-06-23",
        era: "STYLE",
        duration: "14:41",
        durationMinutes: 15,
        featuredMembers: ["all"],
        tags: ["Short on Time", "Quiz", "Global"],
        subtitles: ["EN"],
        youtubeId: "Sb0HlJQGdc0",
      },
      {
        id: "guest-wkorea-carmen-bag",
        title: "Why Did You Bring This? Carmen's Shared Items!",
        channel: "W KOREA",
        releaseDate: "2025-06-16",
        era: "STYLE",
        duration: "10:42",
        durationMinutes: 11,
        featuredMembers: ["carmen"],
        tags: ["Short on Time", "What's In My Bag", "Carmen Focus"],
        subtitles: ["EN"],
        youtubeId: "I0Yh_mcmNn8",
      },
      {
        id: "guest-idol-human-theater-debut",
        title: "Adorable God-Kids Surprised Searching 'Hearts2Hearts' on Wikipedia",
        channel: "아이돌 인간극장 (Idol Human Theater)",
        releaseDate: "2025-03-01",
        era: "The Chase",
        duration: "34:41",
        durationMinutes: 35,
        featuredMembers: ["all"],
        tags: ["Starter Pack", "Debut Era", "Mockumentary"],
        subtitles: ["EN"],
        youtubeId: "tUOESvUHIuA",
      },
    ],
  },
];

export const HEARTFLIX_ERA_FILTERS = [
  "All",
  "The Chase",
  "STYLE",
  "FOCUS",
  "RUDE!",
  "Lemon Tang",
  "ICONIC HEART",
] as const;

export function getCuratedItemTitle(item: CuratedShelfItem, isId: boolean): string {
  return typeof item.title === "string" ? item.title : isId ? item.title.id : item.title.en;
}
