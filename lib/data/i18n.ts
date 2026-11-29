export type SupportedLang = "auto" | "en" | "id" | "ko" | "ja" | "zh" | "es" | "fr";
export type ResolvedLang = Exclude<SupportedLang, "auto">;

export const LANGUAGE_OPTIONS: { code: SupportedLang; label: string; native: string; flag: string }[] = [
  { code: "auto", label: "Auto Detect", native: "Auto", flag: "✨" },
  { code: "en", label: "English", native: "English", flag: "🇺🇸" },
  { code: "id", label: "Indonesian", native: "Indonesia", flag: "🇮🇩" },
  { code: "ko", label: "Korean", native: "한국어", flag: "🇰🇷" },
  { code: "ja", label: "Japanese", native: "日本語", flag: "🇯🇵" },
  { code: "zh", label: "Chinese", native: "中文", flag: "🇨🇳" },
  { code: "es", label: "Spanish", native: "Español", flag: "🇪🇸" },
  { code: "fr", label: "French", native: "Français", flag: "🇫🇷" },
];

export interface UIStrings {
  nav: {
    home: string;
    watch: string;
    members: string;
    music: string;
    gallery: string;
    schedule: string;
    community: string;
    games: string;
    ai: string;
    socials: string;
    merchandise: string;
  };
  home: {
    badge: string;
    heroLead: string;
    heroDesc: string;
    ctaAi: string;
    ctaMusic: string;
    ctaMembers: string;
    membersStripEyebrow: string;
    membersStripTitle: string;
    membersStripCta: string;
    aiSectionTitle: string;
    aiSectionDesc: string;
    aiDisclaimer: string;
    openAiStudio: string;
    mediaEyebrow: string;
    mediaTitle: string;
    fullSocialHub: string;
    weverseTitle: string;
    weverseDesc: string;
    openCommunity: string;
    scheduleTitle: string;
    openCalendar: string;
    merchTitle: string;
    merchDesc: string;
    exploreMerch: string;
  };
  members: {
    pageBadge: string;
    pageTitle: string;
    pageDesc: string;
    all: string;
    vocalists: string;
    dancers: string;
    favorites: string;
    openPhotobook: string;
    viewFullPhoto: string;
    backToMembers: string;
    saveMember: string;
    savedMember: string;
    birthday: string;
    hometown: string;
    positions: string;
    verifiedFacts: string;
    trivia: string;
    featuredTracks: string;
    officialSources: string;
    exploreOthers: string;
    chatWith: string;
  };
  ai: {
    badge: string;
    title: string;
    desc: string;
    selectTitle: string;
    assistantTitle: string;
    assistantSub: string;
    companionsLabel: string;
    disclaimer: string;
    clear: string;
    regenerate: string;
    copy: string;
    copied: string;
    thinking: string;
    placeholderPrefix: string;
  };
  pages: {
    musicTitle: string;
    musicDesc: string;
    galleryTitle: string;
    galleryDesc: string;
    scheduleTitle: string;
    scheduleDesc: string;
    communityTitle: string;
    communityDesc: string;
    socialsTitle: string;
    socialsDesc: string;
    merchTitle: string;
    merchDesc: string;
    visitProfile: string;
  };
  footer: {
    explore: string;
    official: string;
    socials: string;
    disclaimerTitle: string;
    disclaimerBody: string;
  };
}

const EN: UIStrings = {
  nav: {
    home: "Home",
    watch: "Heartflix",
    members: "Members",
    music: "Music",
    gallery: "Gallery",
    schedule: "Schedule",
    community: "Community",
    games: "Arcade",
    ai: "AI Companion",
    socials: "Socials",
    merchandise: "Merchandise",
  },
  home: {
    badge: "Official Fan Universe",
    heroLead: "EVERY HEART HAS A STORY · CONNECTED THROUGH HEARTS · WELCOME TO THE H2H UNIVERSE",
    heroDesc:
      "Step inside a glossy Frutiger Aero & Lemon Tang digital scrapbook dedicated to Hearts2Hearts (하츠투하츠) and S2U—featuring official visuals from hearts2heartsofficial.jp, discography, live updates, and Gemini AI companions.",
    ctaAi: "Talk to H2H AI Companions",
    ctaMusic: "Explore Discography",
    ctaMembers: "Meet the 8 Members",
    membersStripEyebrow: "Official Profile Portraits · hearts2heartsofficial.jp",
    membersStripTitle: "Meet All Eight Hearts",
    membersStripCta: "View Full Member Profiles",
    aiSectionTitle: "H2H Knowledge Assistant & 8 Fictional AI Companions",
    aiSectionDesc:
      "Ask verified questions about Hearts2Hearts' debut, Lemon Tang concepts, tracks, and official schedules—or enjoy warm, multilingual fictional roleplay conversations with all eight companions.",
    aiDisclaimer: "AI FAN COMPANION — FICTIONAL ROLEPLAY, NOT THE REAL MEMBER.",
    openAiStudio: "Open AI Studio",
    mediaEyebrow: "Collectible Digital Media Gadget",
    mediaTitle: "Watch & Switch Official Platforms",
    fullSocialHub: "Full Social Media Hub",
    weverseTitle: "Official Community & YouTube Feed",
    weverseDesc:
      "Connect on Hearts2Hearts' official Weverse community or track real-time official YouTube uploads and verified comeback announcements.",
    openCommunity: "Open Community Feed",
    scheduleTitle: "Milestones & Birthdays",
    openCalendar: "Open Monthly Calendar",
    merchTitle: "Albums, Fanlights & Kits",
    merchDesc:
      "Discover verified editions like the Official Fanlight, Lemon Tang Photobook, and Japan exclusives—linking straight to official SMTOWN stores.",
    exploreMerch: "Explore Merchandise",
  },
  members: {
    pageBadge: "Eight Hearts · SM Entertainment",
    pageTitle: "Hearts2Hearts Member Photobooks",
    pageDesc:
      "Official member photobook cards for Jiwoo, Carmen, Yuha, Stella, Juun, A-na, Ian, and Ye-on. Tap any portrait to view full photo or open their profile & AI companion.",
    all: "All",
    vocalists: "Vocalists",
    dancers: "Dancers",
    favorites: "Favorites",
    openPhotobook: "Open Photobook",
    viewFullPhoto: "Full Photo",
    backToMembers: "Back to All 8 Members",
    saveMember: "Save Member",
    savedMember: "Saved in Favorites",
    birthday: "Birthday",
    hometown: "Hometown & Nationality",
    positions: "Group Positions",
    verifiedFacts: "Verified Profile Facts",
    trivia: "Fun Facts & Trivia",
    featuredTracks: "Featured Era Spotlights",
    officialSources: "Official Sources",
    exploreOthers: "Explore Other Members",
    chatWith: "Chat with",
  },
  ai: {
    badge: "Google Gemini API · Multilingual Streaming",
    title: "H2H AI Companion Studio",
    desc: "Choose the grounded H2H Knowledge Assistant for verified group facts and source links, or select any of the 8 Fictional Member AI Companions for warm, age-appropriate conversations.",
    selectTitle: "Select AI Experience",
    assistantTitle: "H2H Knowledge Assistant",
    assistantSub: "Verified Facts · Discography · Sources",
    companionsLabel: "8 Fictional Member AI Companions",
    disclaimer: "AI FAN COMPANION — FICTIONAL ROLEPLAY, NOT THE REAL MEMBER.",
    clear: "Clear",
    regenerate: "Regenerate",
    copy: "Copy",
    copied: "Copied",
    thinking: "Thinking...",
    placeholderPrefix: "Message",
  },
  pages: {
    musicTitle: "Physical Shelf & Music Videos",
    musicDesc:
      "Browse every official Hearts2Hearts single album and mini-album with verified tracklists, SMTOWN YouTube MV embeds, and streaming links.",
    galleryTitle: "Media Gallery & Photocard Binder",
    galleryDesc:
      "Inspect official visuals and MV frames in a zoomable lightbox, save your favorite moments, and flip interactive digital photocard emblems.",
    scheduleTitle: "H2H Calendar & Milestones",
    scheduleDesc:
      "Browse verified comeback releases, fanmeeting stops, award milestones, and member birthdays—with countdowns and timezone switching.",
    communityTitle: "S2U Community & Live Updates",
    communityDesc:
      "Stay synced with real uploads from @hearts2hearts.official, verified official milestones, and the Hearts2Hearts Weverse community.",
    socialsTitle: "Hearts2Hearts Social Media Hub",
    socialsDesc:
      "Switch seamlessly between YouTube, TikTok, Instagram, and Weverse inside the collectible H2H Aero Media Deck or visit every official channel.",
    merchTitle: "Official Albums & Collectibles",
    merchDesc:
      "Browse verified Hearts2Hearts albums, photobooks, and official fanlight goods. Live pricing and stock redirect directly to official SMTOWN stores.",
    visitProfile: "Visit Official Profile",
  },
  footer: {
    explore: "Explore Universe",
    official: "Official H2H & SMTOWN",
    socials: "Official Socials",
    disclaimerTitle: "Fan Project & AI Notice",
    disclaimerBody:
      "Not affiliated with SM Entertainment. Member AI Companions are fictional roleplay experiences powered by Google Gemini—not the real members.",
  },
};

const ID: UIStrings = {
  nav: {
    home: "Beranda",
    watch: "Heartflix",
    members: "Member",
    music: "Musik",
    gallery: "Galeri",
    schedule: "Jadwal",
    community: "Komunitas",
    games: "Game",
    ai: "AI Pendamping",
    socials: "Sosial",
    merchandise: "Merchandise",
  },
  home: {
    badge: "Semesta Penggemar Resmi",
    heroLead: "SETIAP HATI PUNYA CERITA · TERHUBUNG LEWAT HATI · SELAMAT DATANG DI H2H UNIVERSE",
    heroDesc:
      "Masuki scrapbook digital Frutiger Aero & Lemon Tang yang didedikasikan untuk Hearts2Hearts (하츠투하츠) dan S2U—lengkap dengan visual resmi dari hearts2heartsofficial.jp, diskografi, update terbaru, dan AI Gemini.",
    ctaAi: "Ngobrol dengan AI H2H",
    ctaMusic: "Jelajahi Diskografi",
    ctaMembers: "Kenalan dengan 8 Member",
    membersStripEyebrow: "Foto Profil Resmi · hearts2heartsofficial.jp",
    membersStripTitle: "Kenali Kedelapan Hati",
    membersStripCta: "Lihat Semua Profil Member",
    aiSectionTitle: "Asisten Pengetahuan H2H & 8 AI Pendamping Fiksi",
    aiSectionDesc:
      "Tanyakan fakta terverifikasi seputar debut Hearts2Hearts, konsep Lemon Tang, lagu, dan jadwal resmi—atau ngobrol seru dengan 8 karakter AI fiksi multibahasa.",
    aiDisclaimer: "PENDAMPING AI PENGGEMAR — ROLEPLAY FIKSI, BUKAN MEMBER ASLI.",
    openAiStudio: "Buka Studio AI",
    mediaEyebrow: "Pemutar Media Digital Koleksi",
    mediaTitle: "Tonton & Ganti Platform Resmi",
    fullSocialHub: "Buka Pusat Media Sosial",
    weverseTitle: "Komunitas Resmi & Feed YouTube",
    weverseDesc:
      "Terhubung dengan S2U di komunitas resmi Weverse Hearts2Hearts atau pantau video YouTube terbaru serta pengumuman comeback terverifikasi.",
    openCommunity: "Buka Feed Komunitas",
    scheduleTitle: "Momen Penting & Ulang Tahun",
    openCalendar: "Buka Kalender Bulanan",
    merchTitle: "Album, Fanlight & Koleksi",
    merchDesc:
      "Temukan edisi resmi seperti Official Fanlight, Photobook Lemon Tang, dan rilisan eksklusif Jepang yang langsung mengarah ke toko resmi SMTOWN.",
    exploreMerch: "Lihat Merchandise",
  },
  members: {
    pageBadge: "Delapan Hati · SM Entertainment",
    pageTitle: "Photobook Member Hearts2Hearts",
    pageDesc:
      "Kartu photobook resmi untuk Jiwoo, Carmen, Yuha, Stella, Juun, A-na, Ian, dan Ye-on. Klik foto untuk pop-up gambar penuh atau buka profil & AI companion.",
    all: "Semua",
    vocalists: "Vokalis",
    dancers: "Penari",
    favorites: "Favorit",
    openPhotobook: "Buka Photobook",
    viewFullPhoto: "Foto Penuh",
    backToMembers: "Kembali ke Semua 8 Member",
    saveMember: "Simpan Member",
    savedMember: "Tersimpan di Favorit",
    birthday: "Tanggal Lahir",
    hometown: "Kota Asal & Kebangsaan",
    positions: "Posisi di Grup",
    verifiedFacts: "Fakta Profil Terverifikasi",
    trivia: "Fakta Menarik & Trivia",
    featuredTracks: "Sorotan Lagu & Era",
    officialSources: "Sumber Resmi",
    exploreOthers: "Jelajahi Member Lainnya",
    chatWith: "Ngobrol dengan",
  },
  ai: {
    badge: "Google Gemini API · Streaming Multibahasa",
    title: "Studio AI Pendamping H2H",
    desc: "Pilih Asisten Pengetahuan H2H untuk fakta terverifikasi beserta tautan sumber resmi, atau pilih salah satu dari 8 AI Pendamping Fiksi untuk percakapan ramah dalam berbagai bahasa.",
    selectTitle: "Pilih Pengalaman AI",
    assistantTitle: "H2H Knowledge Assistant",
    assistantSub: "Fakta Terverifikasi · Diskografi · Sumber",
    companionsLabel: "8 AI Pendamping Member (Fiksi)",
    disclaimer: "PENDAMPING AI PENGGEMAR — ROLEPLAY FIKSI, BUKAN MEMBER ASLI.",
    clear: "Hapus",
    regenerate: "Buat Ulang",
    copy: "Salin",
    copied: "Tersalin",
    thinking: "Sedang berpikir...",
    placeholderPrefix: "Kirim pesan ke",
  },
  pages: {
    musicTitle: "Koleksi Album & Video Musik",
    musicDesc:
      "Jelajahi seluruh single album dan mini-album resmi Hearts2Hearts lengkap dengan daftar lagu, MV YouTube SMTOWN, dan tautan streaming.",
    galleryTitle: "Galeri Media & Binder Photocard",
    galleryDesc:
      "Lihat foto konsep resmi dan frame MV dalam lightbox yang bisa di-zoom, simpan momen favorit, dan balik kartu photocard digital.",
    scheduleTitle: "Kalender & Jadwal H2H",
    scheduleDesc:
      "Pantau tanggal rilis resmi, jadwal fanmeeting HEARTS 2 HOUSE, penghargaan, dan ulang tahun seluruh member dengan hitung mundur.",
    communityTitle: "Komunitas S2U & Update Terbaru",
    communityDesc:
      "Ikuti unggahan terbaru dari @hearts2hearts.official, arsip pengumuman resmi, dan komunitas resmi Hearts2Hearts di Weverse.",
    socialsTitle: "Pusat Media Sosial Hearts2Hearts",
    socialsDesc:
      "Beralih dengan mudah antara YouTube, TikTok, Instagram, dan Weverse di H2H Aero Media Deck atau kunjungi seluruh akun resmi.",
    merchTitle: "Album Resmi & Koleksi SMTOWN",
    merchDesc:
      "Temukan album resmi, photobook, dan fanlight Hearts2Hearts. Cek harga serta stok langsung di toko resmi SMTOWN Global & Jepang.",
    visitProfile: "Kunjungi Profil Resmi",
  },
  footer: {
    explore: "Jelajahi Semesta",
    official: "Resmi H2H & SMTOWN",
    socials: "Sosial Resmi",
    disclaimerTitle: "Catatan Proyek Penggemar & AI",
    disclaimerBody:
      "Tidak berafiliasi dengan SM Entertainment. AI Pendamping Member adalah roleplay fiksi berbasis Google Gemini dan bukan komunikasi langsung dengan artis.",
  },
};

const KO: UIStrings = {
  ...EN,
  nav: {
    home: "홈",
    watch: "Heartflix",
    members: "멤버",
    music: "음악",
    gallery: "갤러리",
    schedule: "스케줄",
    community: "커뮤니티",
    games: "게임",
    ai: "AI 컴패니언",
    socials: "소셜",
    merchandise: "굿즈",
  },
  home: {
    ...EN.home,
    badge: "공식 팬 유니버스",
    heroLead: "모든 마음에는 이야기가 있다 · 마음으로 연결되다 · H2H 유니버스에 오신 것을 환영합니다",
    heroDesc:
      "하츠투하츠(Hearts2Hearts)와 S2U를 위한 레몬탱 × 프루티거 에어로 디지털 스크랩북. 공식 비주얼, 디스코그래피, 실시간 소식, 그리고 Gemini AI 컴패니언을 만나보세요.",
    ctaAi: "H2H AI와 대화하기",
    ctaMusic: "디스코그래피 보기",
    ctaMembers: "8명의 멤버 보기",
    membersStripTitle: "여덟 개의 마음 만나기",
    membersStripCta: "전체 멤버 프로필",
    aiSectionTitle: "H2H 지식 어시스턴트 & 8명의 AI 컴패니언",
    aiDisclaimer: "AI 팬 컴패니언 — 가상 롤플레이이며 실제 멤버가 아닙니다.",
    openAiStudio: "AI 스튜디오 열기",
    mediaTitle: "공식 플랫폼 미디어 데크",
    fullSocialHub: "소셜 허브 보기",
    weverseTitle: "공식 커뮤니티 & 유튜브 피드",
    openCommunity: "커뮤니티 열기",
    scheduleTitle: "주요 일정 & 생일",
    openCalendar: "월간 캘린더 열기",
    merchTitle: "앨범, 응원봉 & 굿즈",
    exploreMerch: "굿즈 보기",
  },
  members: {
    ...EN.members,
    pageTitle: "하츠투하츠 멤버 포토북",
    all: "전체",
    vocalists: "보컬",
    dancers: "댄스",
    favorites: "즐겨찾기",
    openPhotobook: "포토북 열기",
    viewFullPhoto: "전체 사진",
    backToMembers: "모든 멤버로 돌아가기",
    saveMember: "멤버 저장",
    savedMember: "즐겨찾기 저장됨",
    birthday: "생일",
    hometown: "출신지 & 국적",
    positions: "포지션",
    verifiedFacts: "공식 프로필 정보",
    trivia: "흥미로운 트리비아",
    featuredTracks: "대표 곡 & 활동",
    officialSources: "공식 출처",
    exploreOthers: "다른 멤버 보기",
    chatWith: "대화하기:",
  },
  ai: {
    ...EN.ai,
    title: "H2H AI 컴패니언 스튜디오",
    selectTitle: "AI 선택",
    assistantTitle: "H2H 지식 어시스턴트",
    companionsLabel: "8명의 가상 멤버 AI",
    disclaimer: "AI 팬 컴패니언 — 가상 롤플레이이며 실제 멤버가 아닙니다.",
    clear: "초기화",
    regenerate: "다시 생성",
    copy: "복사",
    copied: "복사됨",
    thinking: "생각하는 중...",
    placeholderPrefix: "메시지 보내기:",
  },
  pages: {
    ...EN.pages,
    musicTitle: "공식 디스코그래피 & 뮤직비디오",
    galleryTitle: "미디어 갤러리 & 포토카드 바인더",
    scheduleTitle: "H2H 캘린더 & 마일스톤",
    communityTitle: "S2U 커뮤니티 & 실시간 업데이트",
    socialsTitle: "하츠투하츠 공식 소셜 허브",
    merchTitle: "공식 앨범 & SMTOWN 굿즈",
    visitProfile: "공식 채널 바로가기",
  },
};

const JA: UIStrings = {
  ...EN,
  nav: {
    home: "ホーム",
    watch: "Heartflix",
    members: "メンバー",
    music: "音楽",
    gallery: "ギャラリー",
    schedule: "スケジュール",
    community: "コミュニティ",
    games: "ゲーム",
    ai: "AIコンパニオン",
    socials: "SNS",
    merchandise: "グッズ",
  },
  home: {
    ...EN.home,
    badge: "公式ファンユニバース",
    heroLead: "すべての心に物語がある · 心でつながる · H2H UNIVERSEへようこそ",
    heroDesc:
      "Hearts2HeartsとS2UのためのLemon Tang × Frutiger Aeroデジタルスクラップブック。公式サイトの最新ビジュアル、ディスコグラフィー、最新情報、Gemini AIをお届けします。",
    ctaAi: "H2H AIと話す",
    ctaMusic: "ディスコグラフィー",
    ctaMembers: "8人のメンバーを見る",
    membersStripTitle: "8人のメンバーに会う",
    membersStripCta: "メンバー一覧を見る",
    aiSectionTitle: "H2H ナレッジAI & 8人のAIコンパニオン",
    aiDisclaimer: "AIファンコンパニオン — 架空のロールプレイであり、本人ではありません。",
    openAiStudio: "AIスタジオを開く",
    mediaTitle: "公式メディアデッキ",
    fullSocialHub: "SNSハブへ",
    weverseTitle: "公式コミュニティ & YouTube",
    openCommunity: "コミュニティを開く",
    scheduleTitle: "スケジュール & 誕生日",
    openCalendar: "カレンダーを見る",
    merchTitle: "アルバム・ペンライト・グッズ",
    exploreMerch: "グッズを見る",
  },
  members: {
    ...EN.members,
    pageTitle: "Hearts2Hearts メンバーフォトブック",
    all: "すべて",
    vocalists: "ボーカル",
    dancers: "ダンス",
    favorites: "お気に入り",
    openPhotobook: "フォトブックを開く",
    viewFullPhoto: "拡大写真",
    backToMembers: "メンバー一覧へ戻る",
    saveMember: "お気に入り登録",
    savedMember: "登録済み",
    birthday: "誕生日",
    hometown: "出身地・国籍",
    positions: "担当ポジション",
    verifiedFacts: "公式プロフィール情報",
    trivia: "トリビア",
    featuredTracks: "注目トラック",
    officialSources: "公式ソース",
    exploreOthers: "他のメンバーを見る",
    chatWith: "AIと話す:",
  },
  ai: {
    ...EN.ai,
    title: "H2H AIコンパニオンスタジオ",
    selectTitle: "AIを選択",
    assistantTitle: "H2H ナレッジアシスタント",
    companionsLabel: "8人の架空メンバーAI",
    disclaimer: "AIファンコンパニオン — 架空のロールプレイであり、本人ではありません。",
    clear: "クリア",
    regenerate: "再生成",
    copy: "コピー",
    copied: "コピー完了",
    thinking: "入力中...",
    placeholderPrefix: "メッセージ:",
  },
  pages: {
    ...EN.pages,
    musicTitle: "公式ディスコグラフィー & MV",
    galleryTitle: "メディアギャラリー & フォトカード",
    scheduleTitle: "H2H カレンダー & マイルストーン",
    communityTitle: "S2U コミュニティ & 最新情報",
    socialsTitle: "Hearts2Hearts 公式SNSハブ",
    merchTitle: "公式アルバム & グッズ",
    visitProfile: "公式ページを開く",
  },
};

const ZH: UIStrings = {
  ...EN,
  nav: {
    home: "首页",
    watch: "Heartflix",
    members: "成员",
    music: "音乐",
    gallery: "图库",
    schedule: "日程",
    community: "社区",
    games: "游戏",
    ai: "AI 伙伴",
    socials: "社交",
    merchandise: "周边",
  },
  home: {
    ...EN.home,
    badge: "官方粉丝宇宙",
    heroLead: "每颗心都有故事 · 用心相连 · 欢迎来到 H2H UNIVERSE",
    ctaAi: "与 H2H AI 对话",
    ctaMusic: "探索音乐作品",
    ctaMembers: "认识 8 位成员",
    membersStripTitle: "认识八位成员",
    membersStripCta: "查看全部成员资料",
    openAiStudio: "打开 AI 工作室",
    openCommunity: "打开社区动态",
    openCalendar: "查看月度日程",
    exploreMerch: "浏览官方周边",
  },
  members: {
    ...EN.members,
    pageTitle: "Hearts2Hearts 成员写真集",
    all: "全部",
    favorites: "收藏",
    openPhotobook: "打开写真集",
    viewFullPhoto: "查看大图",
    backToMembers: "返回全部成员",
  },
  ai: {
    ...EN.ai,
    title: "H2H AI 伙伴工作室",
    clear: "清空",
    regenerate: "重新生成",
    copy: "复制",
    copied: "已复制",
    thinking: "思考中...",
  },
};

const ES: UIStrings = {
  ...EN,
  nav: {
    home: "Inicio",
    watch: "Heartflix",
    members: "Miembros",
    music: "Música",
    gallery: "Galería",
    schedule: "Calendario",
    community: "Comunidad",
    games: "Juegos",
    ai: "IA Compañera",
    socials: "Redes",
    merchandise: "Tienda",
  },
  home: {
    ...EN.home,
    ctaAi: "Hablar con H2H IA",
    ctaMusic: "Explorar Discografía",
    ctaMembers: "Conocer a las 8 Miembros",
    membersStripTitle: "Conoce a los Ocho Corazones",
    openAiStudio: "Abrir Estudio IA",
    openCommunity: "Ver Comunidad",
    openCalendar: "Ver Calendario",
    exploreMerch: "Explorar Tienda",
  },
  members: {
    ...EN.members,
    openPhotobook: "Abrir Photobook",
    viewFullPhoto: "Foto Completa",
    backToMembers: "Volver a las 8 Miembros",
  },
};

const FR: UIStrings = {
  ...EN,
  nav: {
    home: "Accueil",
    watch: "Heartflix",
    members: "Membres",
    music: "Musique",
    gallery: "Galerie",
    schedule: "Calendrier",
    community: "Communauté",
    games: "Jeux",
    ai: "Compagnon IA",
    socials: "Réseaux",
    merchandise: "Boutique",
  },
  home: {
    ...EN.home,
    ctaAi: "Parler à H2H IA",
    ctaMusic: "Explorer la Discographie",
    ctaMembers: "Découvrir les 8 Membres",
    membersStripTitle: "Rencontrez les Huit Cœurs",
    openAiStudio: "Ouvrir le Studio IA",
    openCommunity: "Ouvrir la Communauté",
    openCalendar: "Voir le Calendrier",
    exploreMerch: "Voir la Boutique",
  },
  members: {
    ...EN.members,
    openPhotobook: "Ouvrir le Photobook",
    viewFullPhoto: "Photo Complète",
    backToMembers: "Retour aux 8 Membres",
  },
};

export const UI_TRANSLATIONS: Record<ResolvedLang, UIStrings> = {
  en: EN,
  id: ID,
  ko: KO,
  ja: JA,
  zh: ZH,
  es: ES,
  fr: FR,
};

export function resolveLanguageCode(lang: SupportedLang, browserLocale?: string): ResolvedLang {
  if (lang !== "auto") return lang;
  if (!browserLocale) return "en";
  const prefix = browserLocale.toLowerCase().split("-")[0];
  if (prefix === "id" || prefix === "in") return "id";
  if (prefix === "ko") return "ko";
  if (prefix === "ja") return "ja";
  if (prefix === "zh") return "zh";
  if (prefix === "es") return "es";
  if (prefix === "fr") return "fr";
  return "en";
}
