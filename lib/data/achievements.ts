export interface AlbumCertification {
  id: string;
  release: string;
  region: string;
  body: string;
  level: string;
  peakChart: string;
  reportedSales: number;
  year: number;
}

export interface StreamingMilestone {
  id: string;
  year: number;
  song: string;
  title: { id: string; en: string };
  detail: { id: string; en: string };
}

export interface MusicShowWin {
  winNumber: number;
  date: string;
  show: string;
  song: string;
  note?: string;
}

export interface MajorAward {
  year: number;
  ceremony: string;
  category: string;
  recipient: string;
  result: string;
}

export interface Ambassadorship {
  date: string;
  organization: string;
  title: { id: string; en: string };
}

export const ACHIEVEMENTS_DATA = {
  lastUpdated: "2026-12-25",
  statsOverview: {
    musicShowWins: 9,
    albumCertifications: 4,
    spotify100MTracks: 4,
    spotify200MTracks: 1,
  },
  certifications: [
    {
      id: "cert-lemon-tang",
      release: "Lemon Tang (2nd Mini Album)",
      region: "South Korea",
      body: "KMCA",
      level: "2x Platinum",
      peakChart: "#2 Circle Album Chart",
      reportedSales: 768786,
      year: 2026,
    },
    {
      id: "cert-iconic-heart",
      release: "ICONIC HEART (Japan 1st Single)",
      region: "Japan",
      body: "RIAJ",
      level: "Gold (Physical)",
      peakChart: "#2 Oricon / Billboard Japan Hot 100",
      reportedSales: 49770,
      year: 2026,
    },
    {
      id: "cert-focus",
      release: "FOCUS (1st Mini Album)",
      region: "South Korea",
      body: "KMCA",
      level: "Platinum",
      peakChart: "#4 Circle Album Chart",
      reportedSales: 482388,
      year: 2025,
    },
    {
      id: "cert-the-chase",
      release: "The Chase (1st Single Album)",
      region: "South Korea",
      body: "KMCA",
      level: "Platinum",
      peakChart: "#3 Circle Album Chart",
      reportedSales: 432217,
      year: 2025,
    },
  ] as AlbumCertification[],
  chartAndStreamingMilestones: [
    {
      id: "ms-rude-200m",
      year: 2026,
      song: "RUDE!",
      title: {
        id: "Tembus 200 Juta Stream di Spotify",
        en: "Surpassed 200M Spotify Streams",
      },
      detail: {
        id: "Lagu pertama Hearts2Hearts yang melampaui 200 juta stream Spotify (November 2026) sekaligus meraih posisi #1 Circle Digital Chart Korea.",
        en: "Hearts2Hearts' first track to surpass 200 million Spotify streams (November 2026) and peak at #1 on South Korea's Circle Digital Chart.",
      },
    },
    {
      id: "ms-rude-yearend-2026",
      year: 2026,
      song: "RUDE!",
      title: {
        id: "#1 YouTube & Apple Music Korea 2026",
        en: "#1 on YouTube & Apple Music Korea 2026",
      },
      detail: {
        id: "Menempati peringkat #1 lagu terpopuler YouTube Korea Selatan 2026 dan #1 lagu girl group K-pop di chart akhir tahun Apple Music Korea.",
        en: "Ranked #1 most popular song on YouTube South Korea 2026 and #1 K-pop girl group song on Apple Music South Korea's year-end chart.",
      },
    },
    {
      id: "ms-spotify-100m-club",
      year: 2026,
      song: "The Chase, STYLE, FOCUS, RUDE!",
      title: {
        id: "4 Lagu di Atas 100 Juta Stream Spotify",
        en: "4 Songs Above 100M Spotify Streams",
      },
      detail: {
        id: "Empat lagu utama Hearts2Hearts masing-masing telah melampaui 100 juta pemutaran di Spotify.",
        en: "Four Hearts2Hearts singles have each surpassed 100 million streams on Spotify.",
      },
    },
  ] as StreamingMilestone[],
  musicShowWins: [
    { winNumber: 1, date: "2025-03-11", show: "The Show", song: "The Chase", note: "First-ever music show win" },
    { winNumber: 2, date: "2025-10-28", show: "The Show", song: "FOCUS" },
    { winNumber: 3, date: "2026-03-05", show: "M Countdown", song: "RUDE!" },
    { winNumber: 4, date: "2026-03-14", show: "Show! Music Core", song: "RUDE!" },
    { winNumber: 5, date: "2026-03-19", show: "M Countdown", song: "RUDE!" },
    { winNumber: 6, date: "2026-03-21", show: "Show! Music Core", song: "RUDE!" },
    { winNumber: 7, date: "2026-03-22", show: "Inkigayo", song: "RUDE!" },
    { winNumber: 8, date: "2026-07-02", show: "M Countdown", song: "Lemon Tang" },
    { winNumber: 9, date: "2026-07-08", show: "Show Champion", song: "Lemon Tang" },
  ] as MusicShowWin[],
  majorAwards: [
    { year: 2026, ceremony: "MAMA Awards", category: "Best Song Top 10", recipient: "RUDE!", result: "Won" },
    { year: 2026, ceremony: "Asia Artist Awards", category: "Best Music Video", recipient: "RUDE!", result: "Won" },
    { year: 2026, ceremony: "Asia Artist Awards", category: "Best Artist – Singer", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2026, ceremony: "33rd Hanteo Music Awards", category: "Rookie of the Year", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2026, ceremony: "2nd D Awards", category: "Dreams (Silver Label)", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "Melon Music Awards (MMA)", category: "New Artist of the Year", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "Melon Music Awards (MMA)", category: "Berriz Global Fans' Choice", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "MAMA Awards", category: "Best New Artist", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "MAMA Awards", category: "Fans' Choice Female", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "MAMA Awards", category: "Olive Young K-Beauty Artist", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "Seoul Music Awards", category: "Rookie of the Year", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "Korea Grand Music Awards (KGMA)", category: "IS Rising Star", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "Korea Grand Music Awards (KGMA)", category: "Trend of the Year – Rookie", recipient: "Carmen", result: "Won" },
    { year: 2025, ceremony: "The Fact Music Awards (TMA)", category: "Next Leader", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "K-World Dream Awards", category: "K-World Super Rookies Award", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "Asia Star Entertainer Awards (ASEA)", category: "The Best New Artist", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "Brand of the Year Awards", category: "Female Rookie Idol", recipient: "Hearts2Hearts", result: "Won" },
    { year: 2025, ceremony: "Brand of the Year Awards", category: "Female Idol Rising Star (Indonesia)", recipient: "Hearts2Hearts", result: "Won" },
  ] as MajorAward[],
  ambassadorships: [
    {
      date: "2026-07-01",
      organization: "Supreme Prosecutors' Office of the Republic of Korea",
      title: {
        id: "Duta Remaja Pencegahan Narkoba",
        en: "Youth Drug Prevention Promotional Ambassador",
      },
    },
    {
      date: "2025-06-17",
      organization: "Seoul Metropolitan Government",
      title: {
        id: "Duta Promosi Kota Seoul",
        en: "Seoul City Public Relations Ambassador",
      },
    },
    {
      date: "2025-04",
      organization: "Seoul Spring Festa 2025",
      title: {
        id: "Duta Kehormatan Wonder Show",
        en: "Wonder Show Honorary Ambassador",
      },
    },
  ] as Ambassadorship[],
};
