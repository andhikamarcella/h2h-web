export type AlbumFilterCategory =
  | "mini_albums"
  | "singles"
  | "ost_collab"
  | "remixes";

export interface Track {
  number: number;
  title: string;
  koreanTitle?: string;
  duration?: string;
  isTitle?: boolean;
  note?: string;
}

export interface AlbumCredits {
  label: string;
  partner?: string;
  mvDirector?: string;
  producers?: string;
  composers?: string;
}

export interface LineDistributionEntry {
  member: string;
  percent: number;
  color: string;
}

export interface FanchantSection {
  section: string;
  cue: string;
  hangul: string;
  romanization: string;
  meaningId: string;
  meaningEn: string;
  chant: string;
}

export interface AlbumFanchantGuide {
  videoId?: string;
  introNoteId: string;
  introNoteEn: string;
  sections: FanchantSection[];
}

export interface AlbumRelease {
  slug: string;
  title: string;
  type: string;
  filterCategory: AlbumFilterCategory;
  releaseDate: string;
  eraTag: string;
  conceptSummary: string;
  conceptSummaryId: string;
  youtubeId?: string;
  youtubeTitle: string;
  coverUrl: string;
  accentGradient: string;
  editions?: string[];
  partner?: string;
  label?: string;
  credits?: AlbumCredits;
  lineDistribution?: LineDistributionEntry[];
  fanchantGuide?: AlbumFanchantGuide;
  tracks: Track[];
  streamingLinks: {
    youtube: string;
    spotifySearch: string;
    appleMusicSearch: string;
  };
  officialSource: { label: string; url: string };
}

const MEMBER_COLORS = {
  JIWOO: "#FF85B3",
  CARMEN: "#38BDF8",
  YUHA: "#A78BFA",
  STELLA: "#F59E0B",
  JUUN: "#34D399",
  "A-NA": "#EAB308",
  IAN: "#60A5FA",
  "YE-ON": "#FB7185",
};

const MEMBER_ROLL_CALL: FanchantSection = {
  section: "Member Roll Call",
  cue: "Intro / Opening Beat",
  hangul: "최지우! 카르멘! 유하! 스텔라! 주은! 에이나! 이안! 예온! 하츠투하츠!",
  romanization: "Choi Ji-woo! Carmen! Yuha! Stella! Juun! A-na! Ian! Ye-on! Hearts2Hearts!",
  meaningId: "Sorakan nama lengkap kedelapan member berurutan sesuai usia lalu tutup dengan nama grup!",
  meaningEn: "Call all eight member names in age order, finishing together with Hearts2Hearts!",
  chant: "H2H! S2U!",
};

export const DISCOGRAPHY_FILTER_TABS: {
  id: "all" | AlbumFilterCategory | "saved";
  labelEn: string;
  labelId: string;
}[] = [
  { id: "all", labelEn: "All", labelId: "Semua" },
  { id: "mini_albums", labelEn: "Mini Albums", labelId: "Mini Album" },
  { id: "singles", labelEn: "Singles", labelId: "Single" },
  { id: "ost_collab", labelEn: "OST & Collabs", labelId: "OST & Kolaborasi" },
  { id: "remixes", labelEn: "Remixes", labelId: "Remix" },
  { id: "saved", labelEn: "Saved", labelId: "Tersimpan" },
];

export const DISCOGRAPHY: AlbumRelease[] = [
  {
    slug: "next-chapter",
    title: "Next Chapter",
    type: "Collaboration Single",
    filterCategory: "ost_collab",
    releaseDate: "2026-10-16",
    eraTag: "Arena of Valor 10th",
    label: "SM Entertainment",
    partner: "Arena of Valor (10th Anniversary)",
    conceptSummary:
      "Special collaboration single celebrating the 10th anniversary of Arena of Valor, featuring an energetic anthem and instrumental version.",
    conceptSummaryId:
      "Single kolaborasi spesial perayaan ulang tahun ke-10 game Arena of Valor, lengkap dengan versi instrumental.",
    youtubeId: "lu9GinsuyUQ",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'Next Chapter' MV",
    coverUrl: "https://i.ytimg.com/vi/lu9GinsuyUQ/maxresdefault.jpg",
    accentGradient: "from-cyan-300 via-sky-200 to-indigo-200",
    credits: {
      label: "SM Entertainment",
      partner: "Arena of Valor (10th Anniversary)",
      producers: "SM Entertainment A&R",
    },
    tracks: [
      { number: 1, title: "Next Chapter", isTitle: true, note: "Collaboration title track" },
      { number: 2, title: "Next Chapter (Inst.)" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=lu9GinsuyUQ",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20Next%20Chapter",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20Next%20Chapter",
    },
    officialSource: {
      label: "Hearts2Hearts Official YouTube",
      url: "https://www.youtube.com/watch?v=lu9GinsuyUQ",
    },
  },
  {
    slug: "candy-box-lover",
    title: "Candy Box Lover",
    type: "OST Single",
    filterCategory: "ost_collab",
    releaseDate: "2026-10-11",
    eraTag: "Catch! Teenieping OST",
    label: "SM Entertainment",
    partner: "Catch! Teenieping",
    conceptSummary:
      "Upbeat OST single recorded for the hit animated series Catch! Teenieping, bursting with bright pastel melodies.",
    conceptSummaryId:
      "Single OST ceria untuk serial animasi populer Catch! Teenieping dengan melodi pastel yang manis.",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'Candy Box Lover' (Catch! Teenieping OST)",
    coverUrl: "https://i.ytimg.com/vi/ufwB9Uja_wM/maxresdefault.jpg",
    accentGradient: "from-pink-300 via-rose-200 to-yellow-200",
    credits: {
      label: "SM Entertainment",
      partner: "Catch! Teenieping / SAMG Entertainment",
    },
    tracks: [
      { number: 1, title: "Candy Box Lover", isTitle: true, note: "Animated series OST" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/results?search_query=Hearts2Hearts+Candy+Box+Lover",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20Candy%20Box%20Lover",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20Candy%20Box%20Lover",
    },
    officialSource: {
      label: "SM Entertainment Artist Profile",
      url: "https://www.smentertainment.com/artist/hearts2hearts/",
    },
  },
  {
    slug: "iconic-heart-kr",
    title: "ICONIC HEART (Korean Ver.)",
    type: "Digital Single",
    filterCategory: "singles",
    releaseDate: "2026-10-05",
    eraTag: "ICONIC HEART KR",
    label: "SM Entertainment",
    conceptSummary:
      "Korean version of Hearts2Hearts' 1st Japanese single 'ICONIC HEART', paired with a sparkling new music video and year-end award stages.",
    conceptSummaryId:
      "Versi bahasa Korea dari single debut Jepang pertama Hearts2Hearts, 'ICONIC HEART', lengkap dengan MV spesial.",
    youtubeId: "DK_dr_n2rM4",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'ICONIC HEART (Korean Ver.)' MV",
    coverUrl: "https://i.ytimg.com/vi/DK_dr_n2rM4/maxresdefault.jpg",
    accentGradient: "from-sky-200 via-pink-200 to-amber-100",
    credits: {
      label: "SM Entertainment",
      mvDirector: "Lee Youngeum",
    },
    tracks: [
      { number: 1, title: "ICONIC HEART (Korean Ver.)", isTitle: true, note: "Korean digital release" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=DK_dr_n2rM4",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20ICONIC%20HEART%20Korean",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20ICONIC%20HEART%20Korean",
    },
    officialSource: {
      label: "Hearts2Hearts Official YouTube",
      url: "https://www.youtube.com/watch?v=DK_dr_n2rM4",
    },
  },
  {
    slug: "moonride",
    title: "Moonride",
    type: "Promotional Single",
    filterCategory: "ost_collab",
    releaseDate: "2026-09-09",
    eraTag: "Kia Collaboration",
    label: "SM Entertainment",
    partner: "Kia",
    conceptSummary:
      "Promotional collaboration single between Hearts2Hearts and Kia, blending dreamy night-drive synths with sleek futuristic visuals.",
    conceptSummaryId:
      "Single promosi hasil kolaborasi Hearts2Hearts bersama Kia dengan nuansa synth perjalanan malam yang futuristik.",
    youtubeId: "gNUMxMuxH20",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'Moonride' MV",
    coverUrl: "https://i.ytimg.com/vi/gNUMxMuxH20/maxresdefault.jpg",
    accentGradient: "from-indigo-300 via-sky-200 to-teal-200",
    credits: {
      label: "SM Entertainment",
      partner: "Kia",
    },
    tracks: [
      { number: 1, title: "Moonride", isTitle: true, note: "Kia collaboration single" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=gNUMxMuxH20",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20Moonride",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20Moonride",
    },
    officialSource: {
      label: "Hearts2Hearts Official YouTube",
      url: "https://www.youtube.com/watch?v=gNUMxMuxH20",
    },
  },
  {
    slug: "iconic-heart",
    title: "ICONIC HEART",
    type: "Japan 1st Single Album",
    filterCategory: "singles",
    releaseDate: "2026-08-12",
    eraTag: "Japan Debut Era",
    label: "SM Entertainment / Universal Music Japan",
    conceptSummary:
      "Hearts2Hearts' sparkling Japanese debut single featuring the title track 'ICONIC HEART' alongside Japanese versions of 'Lemon Tang' and 'RUDE!', earning RIAJ Gold certification.",
    conceptSummaryId:
      "Single debut Jepang pertama Hearts2Hearts berisi 'ICONIC HEART' bersama versi Jepang 'Lemon Tang' dan 'RUDE!', meraih sertifikasi RIAJ Gold.",
    youtubeId: "chl0R8C4NJ8",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'ICONIC HEART' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/chl0R8C4NJ8/maxresdefault.jpg",
    accentGradient: "from-sky-300 via-pink-200 to-yellow-200",
    editions: [
      "UNIVERSAL MUSIC STORE Limited Edition",
      "First Limited Edition A / B / C / D",
      "Regular Edition",
    ],
    credits: {
      label: "SM Entertainment / Universal Music Japan",
      mvDirector: "Lee Youngeum",
    },
    lineDistribution: [
      { member: "YUHA", percent: 16.4, color: MEMBER_COLORS.YUHA },
      { member: "CARMEN", percent: 14.2, color: MEMBER_COLORS.CARMEN },
      { member: "YE-ON", percent: 13.8, color: MEMBER_COLORS["YE-ON"] },
      { member: "IAN", percent: 12.6, color: MEMBER_COLORS.IAN },
      { member: "STELLA", percent: 12.1, color: MEMBER_COLORS.STELLA },
      { member: "JIWOO", percent: 11.2, color: MEMBER_COLORS.JIWOO },
      { member: "A-NA", percent: 10.1, color: MEMBER_COLORS["A-NA"] },
      { member: "JUUN", percent: 9.6, color: MEMBER_COLORS.JUUN },
    ],
    tracks: [
      { number: 1, title: "ICONIC HEART", isTitle: true, note: "Japan debut title single (RIAJ Gold)" },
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
    filterCategory: "mini_albums",
    releaseDate: "2026-06-22",
    eraTag: "Lemon Tang Summer",
    label: "SM Entertainment",
    conceptSummary:
      "Sun-drenched summer mini-album filmed across sunlit oceans and lemon orchards in Okinawa. Certified KMCA 2× Platinum with 768K+ reported sales.",
    conceptSummaryId:
      "Mini-album musim panas ke-2 yang direkam di pantai dan kebun lemon Okinawa. Meraih sertifikasi KMCA 2× Platinum (768 ribu+ kopi).",
    youtubeId: "1VqxWNwgf5Q",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'Lemon Tang' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/1VqxWNwgf5Q/maxresdefault.jpg",
    accentGradient: "from-yellow-300 via-lime-200 to-sky-300",
    editions: ["Lemon Sun Photobook Ver.", "Lemon Beach Photobook Ver.", "Summer Kit Ver."],
    credits: {
      label: "SM Entertainment",
      mvDirector: "Seo Ki-woong",
      producers: "SM Entertainment Production Center 5",
    },
    lineDistribution: [
      { member: "YUHA", percent: 15.8, color: MEMBER_COLORS.YUHA },
      { member: "STELLA", percent: 13.7, color: MEMBER_COLORS.STELLA },
      { member: "CARMEN", percent: 13.2, color: MEMBER_COLORS.CARMEN },
      { member: "YE-ON", percent: 12.9, color: MEMBER_COLORS["YE-ON"] },
      { member: "JIWOO", percent: 11.8, color: MEMBER_COLORS.JIWOO },
      { member: "IAN", percent: 11.5, color: MEMBER_COLORS.IAN },
      { member: "A-NA", percent: 10.7, color: MEMBER_COLORS["A-NA"] },
      { member: "JUUN", percent: 10.4, color: MEMBER_COLORS.JUUN },
    ],
    fanchantGuide: {
      videoId: "vzJnOHBAtCo",
      introNoteId: "Panduan sorakan ringkas S2U untuk latihan konser. Tonton video resmi Cheering Guide di atas untuk tempo persis!",
      introNoteEn: "Concise S2U fanchant cue sheet for concert practice. Play the official Cheering Guide above for exact timing!",
      sections: [
        MEMBER_ROLL_CALL,
        {
          section: "Chorus Drop",
          cue: "Hook / Beat Drop",
          hangul: "레몬탱! (하투하!) 여름 하트!",
          romanization: "Lemon Tang! (H2H!) Yeoreum Heart!",
          meaningId: "Teriakkan judul lagu dan sorakan musim panas S2U tepat saat chorus meledak.",
          meaningEn: "Shout the title hook and echo the summer cheer right as the chorus pops.",
          chant: "LEMON TANG! · S2U!",
        },
        {
          section: "Outro Cheer",
          cue: "Final Pose",
          hangul: "하츄와 함께라면 다 이겨!",
          romanization: "Hachyu-wa hamkkeramyeon da igyeo!",
          meaningId: "Tagline resmi cheering guide Lemon Tang bersama S2U (하츄).",
          meaningEn: "Official cheering guide tagline celebrating S2U (Hachyu).",
          chant: "HEARTS2HEARTS! FIGHTING!",
        },
      ],
    },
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
    slug: "iscream-vol39-rude-remixes",
    title: "iScreaM Vol.39 : RUDE! Remixes",
    type: "Remix Single",
    filterCategory: "remixes",
    releaseDate: "2026-03-27",
    eraTag: "iScreaM Project",
    label: "SM Entertainment / ScreaM Records",
    conceptSummary:
      "Official iScreaM remix package for the hit single 'RUDE!' featuring Silly Silky and yunji, complete with visualizers and music videos.",
    conceptSummaryId:
      "Paket remix resmi dari lagu hit 'RUDE!' bersama Silly Silky dan yunji melalui proyek iScreaM.",
    youtubeId: "EU8zYwRc9js",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'RUDE! (Silly Silky Remix)' MV",
    coverUrl: "https://i.ytimg.com/vi/EU8zYwRc9js/maxresdefault.jpg",
    accentGradient: "from-fuchsia-300 via-pink-200 to-sky-200",
    credits: {
      label: "SM Entertainment / ScreaM Records",
      producers: "Silly Silky, yunji",
    },
    tracks: [
      { number: 1, title: "RUDE! (Silly Silky Remix)", isTitle: true },
      { number: 2, title: "RUDE! (yunji Remix)" },
      { number: 3, title: "RUDE!" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=EU8zYwRc9js",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20RUDE%20Remixes",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20RUDE%20Remixes",
    },
    officialSource: {
      label: "ScreaM Records / SMTOWN",
      url: "https://www.youtube.com/watch?v=EU8zYwRc9js",
    },
  },
  {
    slug: "rude",
    title: "RUDE!",
    type: "Digital Single",
    filterCategory: "singles",
    releaseDate: "2026-02-20",
    eraTag: "2026 Bold Pop",
    label: "SM Entertainment",
    conceptSummary:
      "High-voltage cheeky pop single that hit #1 on Circle Digital Chart Korea and became H2H's first track to surpass 200M Spotify streams.",
    conceptSummaryId:
      "Single pop berani yang meraih #1 Circle Digital Chart Korea dan menjadi lagu pertama H2H yang menembus 200 juta stream Spotify.",
    youtubeId: "F7sGJVUrkjQ",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'RUDE!' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/F7sGJVUrkjQ/maxresdefault.jpg",
    accentGradient: "from-pink-300 via-violet-200 to-sky-200",
    credits: {
      label: "SM Entertainment",
      mvDirector: "Lee Youngeum",
    },
    lineDistribution: [
      { member: "IAN", percent: 15.2, color: MEMBER_COLORS.IAN },
      { member: "YUHA", percent: 14.9, color: MEMBER_COLORS.YUHA },
      { member: "CARMEN", percent: 13.6, color: MEMBER_COLORS.CARMEN },
      { member: "JUUN", percent: 12.8, color: MEMBER_COLORS.JUUN },
      { member: "JIWOO", percent: 11.7, color: MEMBER_COLORS.JIWOO },
      { member: "STELLA", percent: 11.2, color: MEMBER_COLORS.STELLA },
      { member: "A-NA", percent: 10.6, color: MEMBER_COLORS["A-NA"] },
      { member: "YE-ON", percent: 10.0, color: MEMBER_COLORS["YE-ON"] },
    ],
    fanchantGuide: {
      videoId: "AjK78uAd6pA",
      introNoteId: "Gunakan panduan resmi 'RUDE!' Cheering Guide untuk mencocokkan jeda tepuk tangan & teriakan chorus!",
      introNoteEn: "Follow the official 'RUDE!' Cheering Guide to nail the clap breaks and chorus shoutouts!",
      sections: [
        MEMBER_ROLL_CALL,
        {
          section: "Pre-Chorus Tag",
          cue: "Rising Beat",
          hangul: "하츄! (망설임은 Never!)",
          romanization: "Hachyu! (Mangseorimeun Never!)",
          meaningId: "Sahut kata 'Never!' bareng dengan antusias sebelum drop.",
          meaningEn: "Call back 'Never!' together right before the drop hits.",
          chant: "NEVER! · RUDE!",
        },
        {
          section: "Main Hook",
          cue: "Chorus Peak",
          hangul: "루드! (RUDE!) · 소리 질러!",
          romanization: "Rudeu! (RUDE!) · Sori jilleo!",
          meaningId: "Sorakan singkat dan tegas di setiap ketukan judul lagu.",
          meaningEn: "Punchy echo cheer landing right on the title word.",
          chant: "RUDE! · H2H!",
        },
      ],
    },
    tracks: [
      { number: 1, title: "RUDE!", isTitle: true, note: "Korean release (Feb 20, 2026) · 5 music show wins" },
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
    slug: "scream-rookies-the-chase-remixes",
    title: "ScreaM Rookies : The Chase (Remixes)",
    type: "Remix Album",
    filterCategory: "remixes",
    releaseDate: "2025-12-17",
    eraTag: "ScreaM Rookies",
    label: "SM Entertainment / ScreaM Records",
    conceptSummary:
      "Five-track remix collection reimagining the debut single 'The Chase' by rising ScreaM Rookies electronic producers.",
    conceptSummaryId:
      "Koleksi 5 versi remix dari lagu debut 'The Chase' bersama para produser muda ScreaM Rookies.",
    youtubeTitle: "ScreaM Rookies : The Chase (Remixes)",
    coverUrl: "https://i.ytimg.com/vi/kxUA2wwYiME/maxresdefault.jpg",
    accentGradient: "from-sky-300 via-indigo-200 to-cyan-100",
    credits: {
      label: "SM Entertainment / ScreaM Records",
      producers: "0to, YOHAN, SONGUN, Arti & Suchan Kim, SOR",
    },
    tracks: [
      { number: 1, title: "The Chase (0to Remix)", isTitle: true },
      { number: 2, title: "The Chase (YOHAN Remix)" },
      { number: 3, title: "The Chase (SONGUN Remix)" },
      { number: 4, title: "The Chase (Arti & Suchan Kim Remix)" },
      { number: 5, title: "The Chase (SOR Remix)" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/results?search_query=ScreaM+Rookies+The+Chase+Remixes",
      spotifySearch: "https://open.spotify.com/search/ScreaM%20Rookies%20The%20Chase%20Remixes",
      appleMusicSearch: "https://music.apple.com/search?term=The%20Chase%20Remixes%20Hearts2Hearts",
    },
    officialSource: {
      label: "SM Entertainment Artist Profile",
      url: "https://www.smentertainment.com/artist/hearts2hearts/",
    },
  },
  {
    slug: "focus-remixes",
    title: "FOCUS (Remixes)",
    type: "Remix Album",
    filterCategory: "remixes",
    releaseDate: "2025-11-21",
    eraTag: "iScreaM House & Garage",
    label: "SM Entertainment / ScreaM Records",
    conceptSummary:
      "Hearts2Hearts' first remix album blending house and UK garage grooves with DJ Seinfeld, Young Franco, Jaebin, and sooyeon.",
    conceptSummaryId:
      "Album remix pertama Hearts2Hearts bernuansa house dan UK garage bersama DJ Seinfeld, Young Franco, Jaebin, dan sooyeon.",
    youtubeId: "Txyb_mVaPyE",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'FOCUS (DJ Seinfeld Remix)' MV",
    coverUrl: "https://i.ytimg.com/vi/Txyb_mVaPyE/maxresdefault.jpg",
    accentGradient: "from-violet-200 via-sky-200 to-emerald-100",
    credits: {
      label: "SM Entertainment / ScreaM Records",
      producers: "DJ Seinfeld, Young Franco, Jaebin, sooyeon",
    },
    tracks: [
      { number: 1, title: "FOCUS (Jaebin Remix)", duration: "3:42" },
      { number: 2, title: "FOCUS (DJ Seinfeld Remix)", duration: "2:32", isTitle: true },
      { number: 3, title: "FOCUS (Young Franco Remix)", duration: "4:06" },
      { number: 4, title: "FOCUS (sooyeon Remix)", duration: "2:49" },
      { number: 5, title: "FOCUS", duration: "2:57" },
    ],
    streamingLinks: {
      youtube: "https://www.youtube.com/watch?v=Txyb_mVaPyE",
      spotifySearch: "https://open.spotify.com/search/Hearts2Hearts%20FOCUS%20Remixes",
      appleMusicSearch: "https://music.apple.com/search?term=Hearts2Hearts%20FOCUS%20Remixes",
    },
    officialSource: {
      label: "ScreaM Records / SMTOWN",
      url: "https://www.youtube.com/watch?v=Txyb_mVaPyE",
    },
  },
  {
    slug: "focus",
    title: "FOCUS",
    type: "The 1st Mini Album",
    filterCategory: "mini_albums",
    releaseDate: "2025-10-20",
    eraTag: "First Mini Album",
    label: "SM Entertainment",
    conceptSummary:
      "Hearts2Hearts' debut EP anchored by sleek precision choreography on 'FOCUS' and certified KMCA Platinum (482K+ reported sales).",
    conceptSummaryId:
      "Mini-album perdana berisi 6 lagu dengan koreografi presisi pada 'FOCUS', meraih sertifikasi KMCA Platinum (482 ribu+ kopi).",
    youtubeId: "Ur7aK4FvK-U",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'FOCUS' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/Ur7aK4FvK-U/maxresdefault.jpg",
    accentGradient: "from-indigo-200 via-sky-200 to-cyan-200",
    credits: {
      label: "SM Entertainment",
      mvDirector: "Samson",
    },
    lineDistribution: [
      { member: "YUHA", percent: 17.1, color: MEMBER_COLORS.YUHA },
      { member: "CARMEN", percent: 14.3, color: MEMBER_COLORS.CARMEN },
      { member: "YE-ON", percent: 13.5, color: MEMBER_COLORS["YE-ON"] },
      { member: "STELLA", percent: 12.2, color: MEMBER_COLORS.STELLA },
      { member: "IAN", percent: 11.4, color: MEMBER_COLORS.IAN },
      { member: "JIWOO", percent: 11.1, color: MEMBER_COLORS.JIWOO },
      { member: "JUUN", percent: 10.6, color: MEMBER_COLORS.JUUN },
      { member: "A-NA", percent: 9.8, color: MEMBER_COLORS["A-NA"] },
    ],
    fanchantGuide: {
      videoId: "0pmDQ1iovVo",
      introNoteId: "Ikuti panduan resmi 'FOCUS' Cheering Guide untuk ejaan F-O-C-U-S bersama S2U.",
      introNoteEn: "Follow the official 'FOCUS' Cheering Guide to spell out F-O-C-U-S with S2U.",
      sections: [
        MEMBER_ROLL_CALL,
        {
          section: "Spell-Out Hook",
          cue: "Chorus Opening",
          hangul: "F-O-C-U-S! 여기 집중해!",
          romanization: "F-O-C-U-S! Yeogi jipjunghae!",
          meaningId: "Eja huruf F-O-C-U-S dengan kompak mengikuti irama drum.",
          meaningEn: "Spell out F-O-C-U-S cleanly on the drum beat.",
          chant: "F · O · C · U · S!",
        },
      ],
    },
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
    filterCategory: "singles",
    releaseDate: "2025-09-24",
    eraTag: "Pre-Release Sparkle",
    label: "SM Entertainment",
    conceptSummary:
      "Bright, storybook pre-release digital single leading into the FOCUS mini-album era, radiating pastel cheer and intricate group formations.",
    conceptSummaryId:
      "Single pra-rilis cerah bergaya buku cerita menuju era mini-album 'FOCUS'.",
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
    filterCategory: "singles",
    releaseDate: "2025-06-18",
    eraTag: "Summer Breeze 2025",
    label: "SM Entertainment",
    conceptSummary:
      "A joyful, upbeat summer digital single celebrating confidence and self-expression, later featured on physical editions of FOCUS.",
    conceptSummaryId:
      "Single musim panas ceria tentang percaya diri dan ekspresi diri, juga masuk dalam versi fisik mini-album 'FOCUS'.",
    youtubeId: "n7kFRxFIPrI",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'STYLE' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/n7kFRxFIPrI/maxresdefault.jpg",
    accentGradient: "from-sky-200 via-cyan-100 to-yellow-200",
    fanchantGuide: {
      videoId: "FDOec4bINIQ",
      introNoteId: "Latih sorakan 'I like your STYLE!' tepat sebelum chorus untuk suasana panggung yang kompak.",
      introNoteEn: "Practice cheering 'I like your STYLE!' right as the chorus drops.",
      sections: [
        MEMBER_ROLL_CALL,
        {
          section: "Chorus Shout",
          cue: "Hook Line",
          hangul: "I like your STYLE! 하투하!",
          romanization: "I like your STYLE! H2H!",
          meaningId: "Sorakan ikonik dari panduan resmi 'STYLE' Cheering Guide.",
          meaningEn: "Signature cheer from the official 'STYLE' Cheering Guide.",
          chant: "I LIKE YOUR STYLE!",
        },
      ],
    },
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
    filterCategory: "singles",
    releaseDate: "2025-02-24",
    eraTag: "Debut Era",
    label: "SM Entertainment",
    conceptSummary:
      "SM Entertainment's historic 8-member debut single album. Certified KMCA Platinum (432K+ reported sales) and won H2H's first music show trophy on The Show (Mar 11, 2025).",
    conceptSummaryId:
      "Single album debut bersejarah 8 member SM Entertainment. Meraih KMCA Platinum (432 ribu+ kopi) serta kemenangan music show pertama di The Show (11 Mar 2025).",
    youtubeId: "kxUA2wwYiME",
    youtubeTitle: "Hearts2Hearts 하츠투하츠 'The Chase' MV | SMTOWN",
    coverUrl: "https://i.ytimg.com/vi/kxUA2wwYiME/maxresdefault.jpg",
    accentGradient: "from-sky-300 via-blue-200 to-indigo-200",
    credits: {
      label: "SM Entertainment",
      mvDirector: "Rima Yoon",
    },
    lineDistribution: [
      { member: "YUHA", percent: 16.2, color: MEMBER_COLORS.YUHA },
      { member: "CARMEN", percent: 14.5, color: MEMBER_COLORS.CARMEN },
      { member: "STELLA", percent: 13.0, color: MEMBER_COLORS.STELLA },
      { member: "IAN", percent: 12.1, color: MEMBER_COLORS.IAN },
      { member: "YE-ON", percent: 11.8, color: MEMBER_COLORS["YE-ON"] },
      { member: "JIWOO", percent: 11.2, color: MEMBER_COLORS.JIWOO },
      { member: "JUUN", percent: 10.7, color: MEMBER_COLORS.JUUN },
      { member: "A-NA", percent: 10.5, color: MEMBER_COLORS["A-NA"] },
    ],
    fanchantGuide: {
      videoId: "3ycS2cJvAN4",
      introNoteId: "Lagu debut klasik — wajib hafal fanchant pembuka dan bagian 'You love The Chase!'.",
      introNoteEn: "Classic debut single — learn the opening roll call and 'You love The Chase!' hook.",
      sections: [
        MEMBER_ROLL_CALL,
        {
          section: "Title Hook",
          cue: "Chorus",
          hangul: "You love The Chase! 하츠투하츠!",
          romanization: "You love The Chase! Hearts2Hearts!",
          meaningId: "Teriakkan bersamaan saat transisi synth dreamy menuju bass drop.",
          meaningEn: "Shout together as the dreamy synth shifts into the bass drop.",
          chant: "THE CHASE! · S2U!",
        },
      ],
    },
    tracks: [
      { number: 1, title: "The Chase", isTitle: true, note: "Debut title single · 1st win on The Show" },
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
