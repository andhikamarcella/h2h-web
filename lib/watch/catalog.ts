export type SeriesSlug =
  | "hearts-chase"
  | "two-three-h2h"
  | "s2cret-diary"
  | "crunchy-hearts"
  | "bh2nd"
  | "solo-unit-vlogs"
  | "stages-specials";

export interface WatchEpisode {
  videoId: string;
  title: string;
  seriesSlug: SeriesSlug;
  seriesTitle: string;
  collection?: string; // Official sub-playlist name (e.g., "Daily BH2ND", "Production BH2ND", "2026 Holiday Vlog")
  episodeNumber?: number;
  duration: string;
  durationSeconds: number;
  thumbnail: string;
  thumbnailFallback: string;
  publishedAt?: string;
  description?: string;
  members?: string[];
  youtubeUrl: string;
}

export interface WatchShort {
  videoId: string;
  title: string;
  publishedAt?: string;
  viewCountText?: string;
  members: string[];
  thumbnailPortrait: string;
  thumbnailFallback: string;
  youtubeUrl: string;
}

export interface WatchSeries {
  slug: SeriesSlug;
  title: string;
  nativeTitle?: string;
  category:
    | "Variety"
    | "Reality & Travel"
    | "Docu-Behind"
    | "Member Vlogs"
    | "Stages & Specials";
  releaseYear: string;
  maturityRating: string;
  qualityTag: "HD";
  genres: string[];
  audioSubtitleInfo: string;
  cast: string[];
  tagline: string;
  description: string;
  playlistIds: { label: string; id: string }[];
  heroVideoId: string;
  accentColor: string;
  episodes: WatchEpisode[];
}

export const OFFICIAL_YOUTUBE_CHANNEL_ID = "UC7Q3HUnJA3nvjZR2JeMn2Cw";
export const OFFICIAL_YOUTUBE_PLAYLISTS_URL =
  "https://www.youtube.com/channel/UC7Q3HUnJA3nvjZR2JeMn2Cw/playlists";

export function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(":").map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

export function extractEpisodeNumber(title: string): number | undefined {
  const match = title.match(/(?:EP\.?\s*|#)(\d+)/i);
  if (!match?.[1]) return undefined;
  const num = Number(match[1]);
  return Number.isNaN(num) ? undefined : num;
}

export function detectMembers(title: string): string[] {
  const map: [string, RegExp][] = [
    ["JIWOO", /jiwoo|지우/i],
    ["CARMEN", /carmen|카르멘|르멘/i],
    ["YUHA", /yuha|유하/i],
    ["STELLA", /stella|스텔라|텔라/i],
    ["JUUN", /juun|주은|준/i],
    ["A-NA", /a[-_ ]?na|에이나/i],
    ["IAN", /\bian\b|이안/i],
    ["YE-ON", /ye[-_ ]?on|예온/i],
  ];
  return map.filter(([, re]) => re.test(title)).map(([name]) => name);
}

interface RawVideoSeed {
  videoId: string;
  title: string;
  duration: string;
  collection?: string;
  episodeNumber?: number;
  publishedAt?: string;
}

function buildEpisodes(
  seriesSlug: SeriesSlug,
  seriesTitle: string,
  seeds: RawVideoSeed[]
): WatchEpisode[] {
  return seeds.map((s) => {
    const epNum = s.episodeNumber ?? extractEpisodeNumber(s.title);
    return {
      videoId: s.videoId,
      title: s.title,
      seriesSlug,
      seriesTitle,
      collection: s.collection,
      episodeNumber: epNum,
      duration: s.duration,
      durationSeconds: parseDurationToSeconds(s.duration),
      thumbnail: `https://i.ytimg.com/vi/${s.videoId}/maxresdefault.jpg`,
      thumbnailFallback: `https://i.ytimg.com/vi/${s.videoId}/hqdefault.jpg`,
      publishedAt: s.publishedAt,
      members: detectMembers(s.title),
      youtubeUrl: `https://www.youtube.com/watch?v=${s.videoId}`,
    };
  });
}

// Chronological / numerical sort helper (EP.0, EP.1, EP.2 ... EP.20)
export function sortEpisodesNumerically(episodes: WatchEpisode[], order: "asc" | "desc" = "asc"): WatchEpisode[] {
  return [...episodes].sort((a, b) => {
    const hasA = typeof a.episodeNumber === "number";
    const hasB = typeof b.episodeNumber === "number";
    if (hasA && hasB) {
      return order === "asc"
        ? (a.episodeNumber as number) - (b.episodeNumber as number)
        : (b.episodeNumber as number) - (a.episodeNumber as number);
    }
    if (hasA) return order === "asc" ? -1 : 1;
    if (hasB) return order === "asc" ? 1 : -1;
    return 0;
  });
}

const HEARTS_CHASE_RAW: RawVideoSeed[] = [
  { videoId: "Ay7nG31ayEM", title: "Hearts Museum OPEN! 작품 설명 및 평론회 ✦ʚ Hearts Chase EP.1 ɞ✦", duration: "37:41", episodeNumber: 1 },
  { videoId: "40gbowq0sD4", title: "다만세부터 수퍼노바까지💃 음악퀴즈🎵 명화 복원🖼️ 릴레이 그림 그리기🎨 Let’s Go! ✦ʚ Hearts Chase EP.2 ɞ✦", duration: "22:26", episodeNumber: 2 },
  { videoId: "61AiPWA50aM", title: "오늘은 냅게🕹️ 냅다 게임하는 날! ✦ʚ Hearts Chase EP.3 ɞ✦", duration: "25:35", episodeNumber: 3 },
  { videoId: "IwFb9c9h3S0", title: "혼돈의 철인 3종 경기(?)💪🏅 ✦ʚ Hearts Chase EP.4 ɞ✦", duration: "23:25", episodeNumber: 4 },
  { videoId: "cUf-j5Nv_IM", title: "환상의 나라 에버랜드로~🎡 봄맞이 피크닉!🌷 ✦ʚ Hearts Chase EP.5 ɞ✦", duration: "31:30", episodeNumber: 5 },
  { videoId: "xoNtDcDCnjI", title: "콜럼버스 대탐험부터 T 익스프레스까지🎢 하투하의 어트랙션 도장깨기🔥 ✦ʚ Hearts Chase EP.6 ɞ✦", duration: "33:49", episodeNumber: 6 },
  { videoId: "C3IR6P79ARQ", title: "MBTI SWITCH! 하루 동안 E ↔️ I 서로 바꾸어 살아본다면? ✦ʚ Hearts Chase EP.7 ɞ✦", duration: "29:43", episodeNumber: 7 },
  { videoId: "HbtWL92U6Sk", title: "서당에서 E로 살아남기🤫 vs 키즈카페에서 I로 살아남기👧 ✦ʚ Hearts Chase EP.8 ɞ✦", duration: "25:28", episodeNumber: 8 },
  { videoId: "Nj3fIE_omak", title: "흥이 오를 대로 오른 Hearts Night🌙 쓸없선부터 마피아 게임까지!🔫 ✦ʚ Hearts Chase EP.9 ɞ✦", duration: "29:43", episodeNumber: 9 },
  { videoId: "rEDEHZptdss", title: "뭉치면 살고!🩵 흩어지면 물수제비!🪨 ✦ʚ Hearts Chase EP.10 ɞ✦", duration: "23:51", episodeNumber: 10 },
  { videoId: "JWfsMjcu8tY", title: "눈물: 흐를게💧 눈물 없이 볼 수 없는 진대 타임 ✦ʚ Hearts Chase EP.11 ɞ✦", duration: "29:20", episodeNumber: 11 },
  { videoId: "5eOPxCQyQs8", title: "네가 놀래 내가 놀래 애매하긴 해 🤷♀️ 휴일의 운명이 달린 하츠 마블 게임♟️ ✦ʚ Hearts Chase EP.12 ɞ✦", duration: "39:36", episodeNumber: 12 },
  { videoId: "qhnA7u2ezFs", title: "절대로 뒤를 돌아봐서는 안 됩니다🩸 비명과 비겁이 난무하는 공포 체험😱 ✦ʚ Hearts Chase EP.13 ɞ✦", duration: "37:27", episodeNumber: 13 },
  { videoId: "bXSTgYC5dUY", title: "왜 컵케이크 괴물이냐고요? 맛으로 그냥 찢으니까요👩🍳🔥 흑백파티쉐들의 최강 디저트 대전! ✦ʚ Hearts Chase EP.14 ɞ✦", duration: "34:39", episodeNumber: 14 },
  { videoId: "DWOu-xB7L9E", title: "아 진짜 이게 팀이 맞을까요?😠 팀원들이 이따위인데💢 승리한 팀은 전원 생존, 패배한 팀은 전원 패배! ✦ʚ Hearts Chase EP.15 ɞ✦", duration: "37:12", episodeNumber: 15 },
  { videoId: "rQjzc2FMov4", title: "우리 몬데 이렇게 개그에 욕심이 많은 거야?(°□°)! 가차 없이 쏘고🔫 맞고 때리는(?) 하츠불가마!♨️ ✦ʚ Hearts Chase EP.16 ɞ✦", duration: "36:32", episodeNumber: 16 },
  { videoId: "sPlnx4uPHus", title: "경도 하러 왔는데 좀비가 왜 거기서 나와…?!😱 본격 좀비 아포칼립스🧟♀️ RUNNING DEAD ✦ʚ Hearts Chase EP.17 ɞ✦", duration: "31:26", episodeNumber: 17 },
  { videoId: "w4XGopRkWvw", title: "세상을 구할 슈퍼 항체를 내놓아라!💉 이번에는 좀비 세계에서 생존 도전! 🏕️ RUNNING DEAD ✦ʚ Hearts Chase EP.18 ɞ✦", duration: "26:27", episodeNumber: 18 },
  { videoId: "j5hBm_UqBj8", title: "나는 커서 삼촌처럼은 안 될 거예요👶 우당탕탕 시골 대가족🥬 벚꽃나무 하투하걸렸네 ✦ʚ Hearts Chase EP.19 ɞ✦", duration: "39:05", episodeNumber: 19 },
  { videoId: "Kj89aHCOcCg", title: "아니 너무 추해!!!🤦♀️ 반칙과 잡도리가 난무하는 비상금 타기 배 게임 한바탕🥕🪵 벚꽃나무 하투하걸렸네 ✦ʚ Hearts Chase EP.20 ɞ✦", duration: "34:18", episodeNumber: 20 },
];

const TWO_THREE_H2H_RAW: RawVideoSeed[] = [
  { videoId: "VWUfiEFptYY", title: "걸그룹 맞을까요? 아닐까요? 맞혀 봐~🎶 새 단장 기념! 얼렁뚱땅 개편 회의 | 둘셋하투하 EP.0", duration: "17:31", episodeNumber: 0 },
  { videoId: "E9aYK1-8m04", title: "아니 어디 가는 거예요? ˗ˏˋ대충격ˎˊ˗ 미치게 놀 준비 되셨습니끄아아악📣 1박 2일 깜짝 올나잇 여행! 밤새놀자탱🍋 | 둘셋하투하 EP.1", duration: "37:53", episodeNumber: 1 },
  { videoId: "M3bXQeTZOmI", title: "이게 진짜 미라클 모닝? 충격 밤새서 노는 소녀들 실존☀️ 새벽 광기와 함께한 노래방&걸스토크💬 밤새놀자탱🍋 | 둘셋하투하 EP.2", duration: "36:43", episodeNumber: 2 },
  { videoId: "9iz0o7qiRX4", title: "다들 놀랄 수도 있어 내 배 보면😱 밥 먹다 말고 전국 올챙이배 대회(?) 둘째 날 야외 활동&먹방🍽️ 밤새놀자탱🍋 | 둘셋하투하 EP.3", duration: "42:39", episodeNumber: 3 },
  { videoId: "J3jGBOMU7oU", title: "시간을 거스르는 자!!! 김종국 선배님처럼 다 뜯어버리는 거죠😏 과연 최강의 초능력자는?! ICONIC POWER RACE🔮 | 둘셋하투하 EP.4", duration: "54:40", episodeNumber: 4 },
  { videoId: "n2dxWmAuhbM", title: "나 절대 안 뜯길 거야↗!!! 절대 안 죽어!!! 이름표 뜯다 머리채 뜯긴(?) 썰 푼다😱 배신이 난무하는 초능력 레이스! ICONIC POWER RACE🔮 | 둘셋하투하 EP.5", duration: "45:43", episodeNumber: 5 },
  { videoId: "s6V262NBfhg", title: "오디세이를 이을 새로운 신화🏛️ 누가 가장 아름다운 신이지?! ˗ˏˋ 숭프로디테 등장ˎˊ˗ 하리스로마신화🏹 | 둘셋하투하 EP.6", duration: "35:54", episodeNumber: 6 },
  { videoId: "CjQkg-CQGKY", title: "나 이러면 다 먹어 진짜!!! 절제력 0 배신력 100 배고픈 신들의 처절한 의리 게임🍴하리스로마신화🏹 | 둘셋하투하 EP.7", duration: "25:29", episodeNumber: 7 },
  { videoId: "Dl23K3PGiI4", title: "이안이 혓바닥이 왜…그래?👅 충격! 수업 중 몰래 두쫀 먹는 학생들이 있다? 나를 맞혀봐부터 선생님 몰래 간식 먹기까지! 🏫수능 특집🏫 대환장 배꼽빠지高 | 둘셋하투하 EP.8", duration: "45:36", episodeNumber: 8, publishedAt: "2026-11-23T11:00:07Z" },
  { videoId: "pw83vg3mW-4", title: "떡이 왜 이렇게 커? 🗣️야 너나 잘해!!! 우당탕탕 교실 대소동! 릴레이 과일 찹쌀떡 & 무궁화꽃이 피었습니다 🏫수능 특집🏫 대환장 배꼽빠지高 | 둘셋하투하 EP.9", duration: "32:46", episodeNumber: 9, publishedAt: "2026-11-30T11:00:00Z" },
];

const S2CRET_DIARY_RAW: RawVideoSeed[] = [
  { videoId: "DuhqlOQjTAI", title: "Our Secret Video Diary [◉¯] *.˚ ༘ S2cret Diary ꒰ EP.0 ꒱", duration: "1:14", episodeNumber: 0 },
  { videoId: "R6Wz7CSLxTc", title: "Getting ready for our first trip to Jeju ᯓ ✈︎ S2cret Diary ꒰ EP.1 ꒱", duration: "32:52", episodeNumber: 1 },
  { videoId: "DKV6oCq0aac", title: "Walking along the Jeju night sea & Picking our hotel roommates 𓇼 ⋆.˚ 𓆉 S2cret Diary ꒰ EP.2 ꒱", duration: "23:58", episodeNumber: 2 },
  { videoId: "fSL6odGvdcE", title: "Making our own BFF rings ⊹₊⟡⋆ S2cret Diary ꒰ EP.3 ꒱", duration: "22:52", episodeNumber: 3 },
  { videoId: "eirKgqco2ig", title: "Capturing memories with my BFF ⋆｡‧˚ʚ📸ɞ˚‧｡⋆ S2cret Diary ꒰ EP.4 ꒱", duration: "18:53", episodeNumber: 4 },
  { videoId: "35F3BiQCutU", title: "Our first overseas trip to Japan ᯓ ✈︎ ⋆°•☁︎ S2cret Diary ꒰ EP.5 ꒱", duration: "31:33", episodeNumber: 5 },
  { videoId: "5QCROPtkBOI", title: "Our comic book cafe day! Mukbang & Board Games ꉂ (´∀｀)ʱªʱªʱª ✧ S2cret Diary ꒰ EP.6 ꒱", duration: "33:02", episodeNumber: 6 },
  { videoId: "Xr1rwMKLe7A", title: "Our First Monjayaki & Pokémon Center in Tokyo ✧｡٩(ˊᗜˋ )و✧*｡ ✧ S2cret Diary ꒰ EP.7 ꒱", duration: "27:10", episodeNumber: 7 },
  { videoId: "hgbFhkIUTWU", title: "A Day in Coloane Village, Macau𓇼 ⋆.˚ Egg Tarts, Bubble Tea & Dinner!(๑ᵔ⤙ᵔ๑) ✧ S2cret Diary ꒰ EP.8 ꒱", duration: "30:41", episodeNumber: 8 },
  { videoId: "mkDdVFm7iI4", title: "Who’s My Secret Santa?⊹ ࣪ 𓃴˚❆ Christmas Market & Our First Christmas Memories🎄 S2cret Diary ꒰ EP.9 ꒱", duration: "32:27", episodeNumber: 9 },
  { videoId: "JMp29HQI-rM", title: "Hotel Room Tour in Hong Kong ⌂*:･ & Our First-Ever Afternoon Tea!🫖 S2cret Diary ꒰ EP.10 ꒱", duration: "40:04", episodeNumber: 10 },
  { videoId: "kmg3SEosPAs", title: "Our Little Night Out in Hong Kong౨ৎ⋆｡˚Dinner with a View&A Ferris Wheel Ride🎡 S2cret Diary ꒰ EP.11 ꒱", duration: "40:36", episodeNumber: 11 },
];

const CRUNCHY_HEARTS_RAW: RawVideoSeed[] = [
  { videoId: "iHNHdNlSWxA", title: "Hearts2Hearts 하츠투하츠 ’The Chase’ MV CommentaryㅣCrunchy Hearts EP.1", duration: "11:04", episodeNumber: 1 },
  { videoId: "gP1M5Rekf-8", title: "Surprise cookie gifts! 내가 바라던 꿈을 이룬 것 같아! ⋆｡‧˚ʚ🍓ɞ˚‧｡⋆ | Crunchy Hearts EP.2", duration: "15:52", episodeNumber: 2 },
  { videoId: "p6usOMIf8zg", title: "Enak banget!!! ♡⟡𓌉◯𓇋₊˚⊹ Tur Sinar Mentari Carmen🌴☀️ | Crunchy Hearts EP.3", duration: "21:26", episodeNumber: 3 },
  { videoId: "qYoa9m8iL-Y", title: "Hearts2Hearts 하츠투하츠 ‘STYLE’ MV CommentaryㅣCrunchy Hearts EP.4", duration: "12:22", episodeNumber: 4 },
  { videoId: "chGbnVaOtU4", title: "ʚ 여러분의 숙면을 책임질 꿈의 요정 유하&이안입니다! ɞ ASMR with Slime and Squishies🎙️ | Crunchy Hearts EP.5", duration: "21:18", episodeNumber: 5 },
  { videoId: "6tuqbGsyswI", title: "✮ 스타즈 베이커리에 오신 것을 환영합니다! ✮ Strawberry Cream Cake Review🍰 | Crunchy Hearts EP.6", duration: "18:26", episodeNumber: 6 },
  { videoId: "WzQhCPyi-Kc", title: "✴︎ 칼국쭈 키링샵에 오신 것을 환영합니다! ✴︎ Making & Unboxing Keychains 🍎🔑 | Crunchy Hearts EP.7", duration: "19:20", episodeNumber: 7 },
  { videoId: "EnO-Tmu43TI", title: "𖧧 최애즈의 말차 카페에 오신 걸 환영합니다! 𖧧 Matcha Dessert Review🍃 | Crunchy Hearts EP.8", duration: "18:55", episodeNumber: 8 },
  { videoId: "9FrXleUWoSY", title: "하투하는 호텔에서 뭘 하면서 놀까? ♡.°⑅ | Crunchy Hearts EP.9", duration: "21:38", episodeNumber: 9 },
  { videoId: "4sNQ7h86FN0", title: "Hearts2Hearts 하츠투하츠 ‘FOCUS’ MV CommentaryㅣCrunchy Hearts EP.10", duration: "12:34", episodeNumber: 10 },
  { videoId: "QhickM0cQes", title: "✶⋆.˚뉴텔라의 스무살 기념 심야 PC방♪⋆.✮ ㅣCrunchy Hearts EP.11", duration: "24:00", episodeNumber: 11 },
  { videoId: "guYf1xXl-4I", title: "5년이… 일주일이랑 같아?ㅣCrunchy Hearts EP.12", duration: "19:25", episodeNumber: 12 },
  { videoId: "ch7R_yRmvrA", title: "뚱냥이ฅ부터 아이돌냥ฅ까지 고양이들 만나고 왔어요 °ʚ₍^. .^₎⟆ɞ° | Crunchy Hearts EP.13", duration: "17:56", episodeNumber: 13 },
  { videoId: "wuKGMvim5JQ", title: "한강에서 자전거도 타고~ 한강 라면도 먹고₊˚⊹♡ | Crunchy Hearts EP.14", duration: "17:49", episodeNumber: 14 },
  { videoId: "-Dpgd6qQgi0", title: "숭큼 다가온 MC 에이나의 음악숭심 숭별회ᯓ★ | Crunchy Hearts EP.15", duration: "27:28", episodeNumber: 15 },
  { videoId: "Pz6FZsw7uUc", title: "Random Hot Pot Challenge", duration: "22:53" },
  { videoId: "yKsGhsb97u4", title: "제1회 하투하 볼링대회 : 일본 편의점 내기🎳", duration: "25:59" },
];

const BH2ND_DAILY_RAW: RawVideoSeed[] = [
  { videoId: "uyHkwnkTVwU", title: "이렇게 쉽게 시크릿이 나온다고?₍ᐢ◉0◉ᐢ₎ | Hearts2Hearts 하츠투하츠 in JAKARTA & RoV T-POP Tournament BH2ND", duration: "21:40", collection: "Daily BH2ND", publishedAt: "2026-11-27T11:00:37Z" },
  { videoId: "NIVIoNmurJs", title: "저를 딸로 받아주신다고요?(σ̴̶̷ ̫σ̴̶̷ )✧ | Hearts2Hearts 하츠투하츠 ‘ICONIC HEART’ Promotion Event in Japan BH2ND #4", duration: "23:05", collection: "Daily BH2ND" },
  { videoId: "OSs7tSLzIRY", title: "우리 연기 안 되겠는데…? (´•ω•`; ) | Hearts2Hearts 하츠투하츠 ‘ICONIC HEART’ Promotion Event in Japan BH2ND #3", duration: "23:13", collection: "Daily BH2ND" },
  { videoId: "644Cy2a1apA", title: "나에게 이런 동생이? 부럽죠?! ദ്ദി ˉ͈̀꒳ˉ͈́ ) | Hearts2Hearts 하츠투하츠 'ICONIC HEART' Music Show BH2ND", duration: "20:28", collection: "Daily BH2ND" },
  { videoId: "kimbXiJZSzc", title: "2027 Hearts2Hearts SEASON’S GREETINGS BEHIND", duration: "19:03", collection: "Daily BH2ND", publishedAt: "2026-10-16T11:00:00Z" },
  { videoId: "YkSmzyw2V7w", title: "안녕하세요 2학년 3반 김다현이라고 합니다아~ l 2026 KM Chart Awards & K-WORLD DREAM AWARDS BH2ND", duration: "19:29", collection: "Daily BH2ND" },
  { videoId: "oHo5QbqTEgI", title: "이안의 챗GPT와 통화를 시켜드리도록 하겠습니다ᯓ★ | Hearts2Hearts 하츠투하츠 2026 TMElive International Music Awards BH2ND", duration: "20:15", collection: "Daily BH2ND" },
  { videoId: "Lh2_HZSj8vs", title: "시구식 무대를 하러 도쿄돔에 왔습니다!(ᵔᗜᵔ)✧* | Hearts2Hearts 하츠투하츠 ‘ICONIC HEART’ Promotion Event in Japan BH2ND #2", duration: "32:37", collection: "Daily BH2ND" },
  { videoId: "FQmWuyL3vSk", title: "이안이를 보면 약간 엄마의 마음이 생겨(ᵔ ᵕ ᵔ)𑣲 | Hearts2Hearts 하츠투하츠 ‘ICONIC HEART’ Promotion Event in Japan BH2ND #1", duration: "25:07", collection: "Daily BH2ND" },
  { videoId: "oVMQTIUI_2c", title: "저는 해삐 했습니다아앙 (๑´^᎑^)~♡ | Hearts2Hearts 하츠투하츠 ‘15-LOVE’ Music Show BH2ND", duration: "27:52", collection: "Daily BH2ND" },
  { videoId: "XdiMWTyev0k", title: "앞으로 더 무럭무럭 자라고 싶습니다! ꒰ ˶• ༝ •˶꒱੭⁾⁾ | Hearts2Hearts 하츠투하츠 2026 SBS 가요대전 Summer BH2ND", duration: "26:34", collection: "Daily BH2ND" },
  { videoId: "zJxPNNxnI6I", title: "이러면 저 화가 나가지고 으른미 할 거예요!(•̀⤙•́) | Hearts2Hearts 하츠투하츠 2026 Seoul Music Awards BH2ND", duration: "19:45", collection: "Daily BH2ND" },
  { videoId: "mgiO2BAng-s", title: "음방에서 누가 돌아왔게~? 나야 하투하ᯓ★ | Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Music Show BH2ND #2", duration: "32:07", collection: "Daily BH2ND" },
  { videoId: "9ZAdhZosHEo", title: "품절대란이 나겠어요~✦ | Hearts2Hearts 하츠투하츠 'Lemon Tang' OFFICIAL Pop-up & MUSINSA Collaboration Pop-up BH2ND", duration: "26:27", collection: "Daily BH2ND" },
  { videoId: "IbFDE10n4Fg", title: "You’re my best view˖⋆.˚ε(´｡•᎑•`)っ | Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Okinawa BH2ND #3", duration: "31:57", collection: "Daily BH2ND" },
  { videoId: "uXKD34jogyU", title: "머리도 완전 웨이브 하구? 네일도 완전 𝓜𝓮𝓻𝓶𝓪𝓲𝓭 𝓝𝓪𝓲𝓵 ☀︎𓂃⛱ | Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Okinawa BH2ND #2", duration: "25:17", collection: "Daily BH2ND" },
  { videoId: "HCwvO_FZQmk", title: "레몬은 어디서 자라지?𖧧 ⋆ʚ𝓣𝓪𝓷𝓰ɞ⋆ | Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Okinawa BH2ND #1", duration: "30:02", collection: "Daily BH2ND" },
  { videoId: "kifpNRpDS08", title: "Hearts2Hearts 하츠투하츠 X LILY BROWN 2nd Behind the Scenes made by LILY BROWN", duration: "16:06", collection: "Daily BH2ND" },
  { videoId: "idq8NTw_5kI", title: "Hearts2Hearts 하츠투하츠 X LILY BROWN Behind the Scenes", duration: "19:48", collection: "Daily BH2ND" },
  { videoId: "8JJ-xohpNJQ", title: "힘 잔뜩 받아가기✶⋆.˚ | Hearts2Hearts 하츠투하츠 SMTOWN LIVE 2025-26 in BANGKOK & 1st Anniversary Event BH2ND", duration: "21:54", collection: "Daily BH2ND" },
  { videoId: "TnromeW-yBw", title: "너무 행복합니다! 제 위에 에펠탑이 있어요˚☽˚.⋆ | Hearts2Hearts 하츠투하츠 K-EXPO INKIGAYO in Paris BH2ND", duration: "26:21", collection: "Daily BH2ND" },
  { videoId: "3Dq4de1J6MA", title: "음료 잘 사주는 예쁜 언니ㅋ✧˖°. | Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Music Show BH2ND #1", duration: "32:39", collection: "Daily BH2ND" },
  { videoId: "XuF2l1-1bmQ", title: "저 원래 초미녀랑 낯가리거든요? (^᎑^๑)/♡ | Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Challenge BH2ND", duration: "16:02", collection: "Daily BH2ND" },
  { videoId: "bOYjVrHpTN4", title: "멤버들이 있어서 너무너무 든든했구 𐔌՞ ܸ.ˬ.ܸ՞𐦯♥ | Hearts2Hearts 하츠투하츠 2026 ASEA BH2ND", duration: "26:21", collection: "Daily BH2ND" },
  { videoId: "AQMnmqiQG28", title: "이참에 엄마한테 전화를 해볼까요? ˗ˏˋ ☏ ˎˊ˗ | Hearts2Hearts 하츠투하츠 2026 WIEA BH2ND", duration: "27:54", collection: "Daily BH2ND" },
  { videoId: "8kjGctEsPLw", title: "예쁘겠지… 언니 오늘 생일이니까 ٩(ˊᗜˋ*)و♡ | Hearts2Hearts 하츠투하츠 Our Days in TOKYO BH2ND #1", duration: "30:16", collection: "Daily BH2ND" },
  { videoId: "LZZ6cV8PdWg", title: "Welcome to LA~ 하늘이 완전 파란색이에요⋆☀︎.(˶ᵔ ᵕ ᵔ˶) | Hearts2Hearts 하츠투하츠 Our Days in USA BH2ND #3 LA", duration: "25:08", collection: "Daily BH2ND" },
  { videoId: "FixMQXZWzuw", title: "사~랑하는 르멘핑 생일 축하합니다!♡✧˖° | Hearts2Hearts 하츠투하츠 2026 FANMEETING 'HEARTS 2 HOUSE' in JAKARTA BH2ND", duration: "18:50", collection: "Daily BH2ND" },
  { videoId: "2H4rMbgBfAY", title: "LA 왔으면 핫걸 해야지~( -_•)✮⋆˙ | Hearts2Hearts 하츠투하츠 Our Days in USA BH2ND #2 LA", duration: "33:25", collection: "Daily BH2ND" },
  { videoId: "6ow4_WUGUpw", title: "저희는 지금 𝒯𝒾𝓂ℯ𝓈 𝒮𝓆𝓊𝒶𝓇ℯ에 와있습니다~ ٩(ˊᗜˋ*)وᰔ | Hearts2Hearts 하츠투하츠 Our Days in USA BH2ND #1 New York", duration: "27:29", collection: "Daily BH2ND" },
  { videoId: "Q2_3r4HseN0", title: "상하이 디저트 먹방을 해보겠습니다(ˊᵒ̴̶̷̤ ꇴ ᵒ̴̶̷̤ˋ)♡ | Hearts2Hearts 하츠투하츠 Fan Sign Event in Shanghai BH2ND", duration: "20:51", collection: "Daily BH2ND" },
  { videoId: "fyNZx1g0cnI", title: "진짜 안 울 겁니다!!!…뿌앵 ｡°(° ꒦ິᯅ꒦ິ°)°｡| Hearts2Hearts 하츠투하츠 2026 FANMEETING 'HEARTS 2 HOUSE' in SEOUL BH2ND", duration: "28:47", collection: "Daily BH2ND" },
  { videoId: "-wPMTvc1o10", title: "우리는 짝꿍~ 짝짝짝~짝꿍 (ง˙˘˙)ว | Hearts2Hearts 하츠투하츠 FANMEETING VCR & ‘Electric Shock’ Dance Practice BH2ND", duration: "31:41", collection: "Daily BH2ND" },
  { videoId: "Y-p6I1ZEN3M", title: "가볼까? 야생의 동물들처럼 c(｡⍤⌯⍤｡⃰)ͽ ₍｡☌ ·̫ ☌｡₎ | Hearts2Hearts 하츠투하츠 'RUDE!' Music Show BH2ND #2", duration: "29:58", collection: "Daily BH2ND" },
  { videoId: "UT-x2ImpDF0", title: "루: 루드!!! 드: 드가자아아아앍!!!ᯓ★.ᐟ◟( ˃̶͈◡ ˂̶͈ )◞ | Hearts2Hearts 하츠투하츠 ‘RUDE!’ Music Show BH2ND #1", duration: "32:37", collection: "Daily BH2ND" },
  { videoId: "ajX2KXe4uIY", title: "진짜 감.동. 받았습니다(ˊᵒ̴̶̷̤ ꇴ ᵒ̴̶̷̤ˋ) | Hearts2Hearts 하츠투하츠 SMTOWN LIVE 2025-26 in FUKUOKA BH2ND", duration: "26:30", collection: "Daily BH2ND" },
  { videoId: "TVJ474K1Wpk", title: "2026년도 열심히 찢어보겠습니아옹〜ᰔ⊹ ࣪ ˖ | Hearts2Hearts 하츠투하츠 2025 MBC 가요대제전 BH2ND #2", duration: "20:14", collection: "Daily BH2ND" },
  { videoId: "_Lx7isLHT5g", title: "저희는 미녀모션이에요! 𓂃ෆ˚ | Hearts2Hearts 하츠투하츠 2025 MBC 가요대제전 BH2ND #1", duration: "19:03", collection: "Daily BH2ND" },
  { videoId: "d5rwUz_SOM8", title: "꼬맹이~ 늦게 자지 마? 키 안 크니까ㅋ | Hearts2Hearts 하츠투하츠 2025 SBS 가요대전 BH2ND", duration: "20:31", collection: "Daily BH2ND" },
  { videoId: "KSARBfbflV4", title: "오늘은! MMA-NA 생일 ⋆✴︎˚｡⋆🎂 ༘⋆ | Hearts2Hearts 하츠투하츠 2025 MMA BH2ND", duration: "25:39", collection: "Daily BH2ND" },
  { videoId: "uxkJL3ZWjlw", title: "저희 숭숭이들이! 원숭이들에게 영상 편지 남겨보겠습니다 ⸜(｡˃ ᵕ ˂ )⸝♡ | Hearts2Hearts 하츠투하츠 Fan Sign Event in Japan BH2ND", duration: "21:06", collection: "Daily BH2ND" },
  { videoId: "Wvd4GTugNtE", title: "나도 저런 양 갈래 해보고 싶다 (• ᴖ •｡ ) | 2025 MUSIC BANK GLOBAL FESTIVAL IN JAPAN BH2ND", duration: "20:40", collection: "Daily BH2ND" },
  { videoId: "kKVrzt2ELPs", title: "3관왕.ᐟ.ᐟ.ᐟ 하나 둘 셋 감사합니다.ᐟ.ᐟ.ᐟ | Hearts2Hearts 하츠투하츠 2025 MAMA AWARDS BH2ND", duration: "35:48", collection: "Daily BH2ND" },
  { videoId: "soTavjj85Iw", title: "다~이루어질지니! ଘ( ˊᵕˋ )ଓ | Hearts2Hearts 하츠투하츠 ‘FOCUS’ Showcase BH2ND", duration: "15:57", collection: "Daily BH2ND" },
  { videoId: "33CNBk7ZOs4", title: "하츄와의 비밀 약속은요✮꙳ 𓂃 𓂂𓏸 | Hearts2Hearts 하츠투하츠 2026 FANMEETING 'HEARTS 2 HOUSE' Poster BH2ND", duration: "16:14", collection: "Daily BH2ND" },
  { videoId: "-SmKQwHGTXc", title: "자 다음은 다 같이 안아~ (つ｡˃ ᵕ ˂)つ ⸝♡ | Hearts2Hearts 하츠투하츠 2025 KGMA BH2ND", duration: "16:43", collection: "Daily BH2ND" },
  { videoId: "XUbdua2mS1k", title: "막방 찢어버릴 거예요! ( ◡̀_◡́) | Hearts2Hearts 하츠투하츠 ‘FOCUS’ Music Show BH2ND #2", duration: "30:16", collection: "Daily BH2ND" },
  { videoId: "JJwiWgmraoA", title: "여기 집중하세요 F.O.C.U.S (˵ - _ - ˵ )✧˖ | Hearts2Hearts 하츠투하츠 ‘FOCUS’ Music Show BH2ND #1", duration: "32:05", collection: "Daily BH2ND" },
  { videoId: "agnZiB74OYc", title: "대학 축제 우리 조금 통하는듯~ ദ്ദി ˃ ᴗ ˂ ෆෆ | Hearts2Hearts 하츠투하츠 University Festival 2025 BH2ND", duration: "26:09", collection: "Daily BH2ND" },
  { videoId: "Nc6vB6u49go", title: "하츄 낯가리지 말고 Come on (⸝⸝• ᴗ •⸝⸝) | Hearts2Hearts 하츠투하츠 ‘Pretty Please’ Music Show BH2ND", duration: "25:38", collection: "Daily BH2ND" },
  { videoId: "FVFDNBtwOsE", title: "2026 Hearts2Hearts SEASON’S GREETINGS BEHIND", duration: "25:55", collection: "Daily BH2ND" },
  { videoId: "41tLl4MNnhk", title: "오늘 양갈래도 완전 귀엽게 했어요⋆౨ৎ˚⟡˖ ࣪ | Hearts2Hearts 하츠투하츠 2025 THE FACT MUSIC AWARDS in MACAO BH2ND", duration: "14:56", collection: "Daily BH2ND" },
  { videoId: "QAeJNsSUfpY", title: "우리 하투하 첫 아육대 출전이다아˖*♬˖ ࣪⊹ | Hearts2Hearts 하츠투하츠 2025 Idol Star Athletics Championship Practice BH2ND", duration: "23:33", collection: "Daily BH2ND" },
  { videoId: "ey7ZzAmPbGw", title: "아니 그렇게 하면 더 울어! (˚˃̣̣̥⌓˂̣̣̥ )づ♡ | Hearts2Hearts 하츠투하츠 LaLaLa Festival in Jakarta BH2ND", duration: "15:30", collection: "Daily BH2ND" },
  { videoId: "ZwK1OufACPQ", title: "밋앤그릿 찢고↗ 무대도 찢고↗ 우리 얼굴로 찢고ദ്ദി | Hearts2Hearts 하츠투하츠 2025 TMElive International Music Awards BH2ND", duration: "15:14", collection: "Daily BH2ND" },
  { videoId: "OHmGph3m0Tg", title: "꾸준히 성장하는 하츠투하츠🏆✧˚ ༘ ⋆｡ ˚ | Hearts2Hearts 하츠투하츠 2025 K-WORLD DREAM AWARDS BH2ND", duration: "18:23", collection: "Daily BH2ND" },
  { videoId: "ipZOodMIJhY", title: "우와아아.ᐟ 도쿄돔에서의 첫 무대 ꗯ ⋆˳ ˚ ⋆ | Hearts2Hearts 하츠투하츠 SMTOWN LIVE 2025 in TOKYO BH2ND", duration: "22:02", collection: "Daily BH2ND" },
  { videoId: "GiZWzTW5U4c", title: "야키니쿠도 먹고𓌉◯𓇋 쇼! 음악중심 인 재팬도 하고★༉‧₊˚ | Hearts2Hearts 하츠투하츠 Show! Musiccore in Japan BH2ND", duration: "13:22", collection: "Daily BH2ND" },
  { videoId: "CHDGyxjPWrQ", title: "하츠투하츠의 큰 목표! 신인상 수상했어요₊˚⊹🏆⊹˚₊ | Hearts2Hearts 하츠투하츠 2025 ASEA & Seoul Music Awards BH2ND", duration: "21:20", collection: "Daily BH2ND" },
  { videoId: "ff-tkJoPWiA", title: "안녕하세요 혹시 젤리 좋아하세요~? ‧₊˚⸝ဗီူ⸜⸝ဗီူ⸜⸝ဗီူ⸜˚₊‧| Hearts2Hearts 하츠투하츠 2025 SBS 가요대전 Summer BH2ND", duration: "28:24", collection: "Daily BH2ND" },
  { videoId: "6eRH6GVFR9s", title: "배가 안 찼으면? 어떡해 우뜨카라고 어떡하라고 엉뚱하라고 ( •з• )🍚🍚 | Hearts2Hearts 하츠투하츠 SMTOWN LIVE 2025 in LONDON BH2ND", duration: "19:32", collection: "Daily BH2ND" },
  { videoId: "5OPWRrd44L8", title: "저희 요맘때 ✮Rap✮ 만들었습니다! | Hearts2Hearts 하츠투하츠 요맘때 yomamte Ad BH2ND", duration: "19:52", collection: "Daily BH2ND" },
  { videoId: "4Q3_SBFUlWM", title: "역전 역전!!! 우리 승리 요정 하겠는데~? ᕙ( •̀ ᗜ •́ )ᕗ🏆 | Hearts2Hearts 하츠투하츠 지우&이안 LG 트윈스 시구 BH2ND", duration: "12:12", collection: "Daily BH2ND" },
  { videoId: "XGUkgN_4VCo", title: "너를 가슴 뛰게 하는 건 뭔데𓂃⭒˚.⋆⭑♫ 뭔데엑↗ | Hearts2Hearts 하츠투하츠 ‘STYLE’ Music Show BH2ND", duration: "18:19", collection: "Daily BH2ND" },
  { videoId: "0o3keLdw-lY", title: "메간 트레이너 선배님과 만나 뵙게 될 줄은⋆｡°✩ | Hearts2Hearts 하츠투하츠 WANGO TANGO & SMTOWN LIVE 2025 in LA BH2ND", duration: "18:47", collection: "Daily BH2ND" },
  { videoId: "rpNi6lQeWNs", title: "오마이갓! 첫 SMTOWN!!! | Hearts2Hearts 하츠투하츠 Day Off & SMTOWN LIVE 2025 in Mexico BH2ND", duration: "18:04", collection: "Daily BH2ND" },
  { videoId: "snpkSKVNdeM", title: "오늘 약간 우리 쌍둥이 같다! | Hearts2Hearts 하츠투하츠 Rakuten GirlsAward 2025 SPRING/SUMMER BH2ND", duration: "26:40", collection: "Daily BH2ND" },
  { videoId: "wXXk4dACCrw", title: "지우야 너만 잘하면 돼 (ง •̀_•́)ง✧ | Hearts2Hearts 하츠투하츠 SEOUL SPRING FESTA BH2ND", duration: "15:34", collection: "Daily BH2ND" },
  { videoId: "v_StHwY2E_M", title: "Kunjungan Indonesia Pertama Penuh Kebahagiaan｡𖦹°‧⭑.ᐟ | Hearts2Hearts 하츠투하츠 in JAKARTA BH2ND", duration: "16:01", collection: "Daily BH2ND" },
  { videoId: "73xF273Ew1c", title: "여러분 같이 먹자 Who made this!!!!(๑ᵔ⤙ᵔ๑)♡ | Hearts2Hearts 하츠투하츠 Visiting Shanghai BH2ND", duration: "22:28", collection: "Daily BH2ND" },
  { videoId: "zVIrnx9Jy-k", title: "하츄가 보고싶으면 직접 가야지ᯓ★.ᐟ | Hearts2Hearts 하츠투하츠 Fan Sign Event in Busan, Daegu, Gwangju, Daejeon BH2ND", duration: "18:43", collection: "Daily BH2ND" },
  { videoId: "F-qx8VX25Wk", title: "오늘 데뷔했다! 드디어 데뷔했다⭑𓂃.ᐟ.ᐟ | Hearts2Hearts 하츠투하츠 Debut Showcase BH2ND", duration: "15:37", collection: "Daily BH2ND" },
  { videoId: "UzotXp59tbY", title: "오늘 먹방을 진행하겠습니다! (๑ᵔ⤙ᵔ๑) ⋆✴︎˚｡⋆ | Hearts2Hearts 하츠투하츠 ‘The Chase’ Music Show BH2ND #2", duration: "19:51", collection: "Daily BH2ND" },
  { videoId: "C-AEpv4hw20", title: "🌴: 너는 지금 고양이같아… 😊 : 고라니 같다고요…? | Hearts2Hearts 하츠투하츠 ‘The Chase’ Music Show BH2ND #1", duration: "27:34", collection: "Daily BH2ND" },
  { videoId: "fSC4oEjOFn4", title: "메가MGC커피 가실 때마다 하투하 생각하시구…♡(˃͈ ˂͈ ) | Hearts2Hearts 하츠투하츠 메가MGC커피 Photoshoot BH2ND", duration: "14:20", collection: "Daily BH2ND" },
  { videoId: "X8MNYapJmro", title: "내 얼굴이 뜨는 무신사라니! ٩( ˃▿˂ )۶⟡ | Hearts2Hearts 하츠투하츠 MUSINSA Photoshoot BH2ND", duration: "12:26", collection: "Daily BH2ND" },
  { videoId: "iPK-Oaqmd8E", title: "장신 그룹 하투하! 굿~( ദ്ദി ˙ᗜ˙ ) | Hearts2Hearts 하츠투하츠 DAZED Photoshoot BH2ND", duration: "14:48", collection: "Daily BH2ND" },
];

const BH2ND_PRODUCTION_RAW: RawVideoSeed[] = [
  { videoId: "yRwImzwPuuA", title: "이 영상 10번 넘게 보시면? 꿈에서 이 사람(?)이 나올 거예요ʚɞ | Hearts2Hearts 하츠투하츠 'Next Chapter’ MV BH2ND", duration: "23:15", collection: "Production BH2ND" },
  { videoId: "vSjsCvEAb0M", title: "우리가 제일 사랑하는 차는? Kia…✮ | Hearts2Hearts 하츠투하츠 'Moonride' MV BH2ND", duration: "19:26", collection: "Production BH2ND" },
  { videoId: "TqM3S42Ya-M", title: "Hearts2Hearts 하츠투하츠 '15-LOVE' Dance Practice BH2ND", duration: "21:48", collection: "Production BH2ND" },
  { videoId: "nZ0M4271nIM", title: "저희 너무 귀엽게 나오는 것 같아요♥︎ (??? : 우리잖아ㅎㅋ) | Hearts2Hearts 하츠투하츠 ’ICONIC HEART!’ Jacket BH2ND", duration: "30:19", collection: "Production BH2ND" },
  { videoId: "UWI9YhI1ur0", title: "제가 칠 수 있는 유일한 곡은요! ♬.｡.:*☆ | Hearts2Hearts 하츠투하츠 ’ICONIC HEART’ MV BH2ND #2", duration: "24:47", collection: "Production BH2ND" },
  { videoId: "n0rkfW0-IXQ", title: "Hearts2Hearts 하츠투하츠 ‘ICONIC HEART’ Recording BH2ND", duration: "29:43", collection: "Production BH2ND" },
  { videoId: "yrKHe5t7c8Q", title: "저희는 키라키라 아이돌!⋆. 𐙚 ˚ | Hearts2Hearts 하츠투하츠 ’ICONIC HEART’ MV BH2ND #1", duration: "31:44", collection: "Production BH2ND" },
  { videoId: "_oV_9qLgmi8", title: "Hearts2Hearts 하츠투하츠 'ICONIC HEART' Dance Practice BH2ND", duration: "19:05", collection: "Production BH2ND" },
  { videoId: "SJFnAQf8-D4", title: "야 우리 진짜 멋있다𖤐 뭔가 신경쓰여⸝⸝⸝.ᐟ | Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Jacket & Trailer BH2ND", duration: "29:00", collection: "Production BH2ND" },
  { videoId: "j3a10MLj5K8", title: "Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Recording BH2ND", duration: "25:45", collection: "Production BH2ND" },
  { videoId: "5pGqox3kRGE", title: "Hearts2Hearts 하츠투하츠 ‘Lemon Tang’ Dance Practice BH2ND", duration: "28:27", collection: "Production BH2ND" },
  { videoId: "tjSPledGrnU", title: "저는 귀여웠던 날이 많이 없어요… 그냥 이쁜거죠 ദ്ദി(•ᴗ•́) | Hearts2Hearts 하츠투하츠 'RUDE!’ Trailer BH2ND", duration: "22:13", collection: "Production BH2ND" },
  { videoId: "I_E7r7aVdpM", title: "그만 귀엽자 하투하들아 진짜ㅋ₊˚⊹ᰔ( •̀֊•́ ) | Hearts2Hearts 하츠투하츠 ’RUDE!’ Jacket BH2ND", duration: "21:44", collection: "Production BH2ND" },
  { videoId: "UZ2Z1w7TRds", title: "고백해! 고백해! 고백해! (｡•̀ ,•̀)~✩ | Hearts2Hearts 하츠투하츠 ’RUDE!’ MV BH2ND #2", duration: "29:21", collection: "Production BH2ND" },
  { videoId: "zQ-XkGm0zvI", title: "약간 무서운 인형 느낌쓰 내가 널 잡아먹었다악!!! (^❯⩊❮^)⟆.✦ ݁˖ | Hearts2Hearts 하츠투하츠 ’RUDE!’ MV BH2ND #1", duration: "23:50", collection: "Production BH2ND" },
  { videoId: "0oRul0_3mdo", title: "Hearts2Hearts 하츠투하츠 ‘RUDE!’ Recording BH2ND", duration: "27:19", collection: "Production BH2ND" },
  { videoId: "-SuUEoYEDVw", title: "Hearts2Hearts 하츠투하츠 ‘RUDE!’ Dance Practice BH2ND", duration: "29:09", collection: "Production BH2ND" },
  { videoId: "u8U1OSW5acA", title: "파란색 펄도 발랐습니다~❤︎Ψ(๑˃ ⤙ ˂๑)*｡⋆✧ | Hearts2Hearts 하츠투하츠 'FOCUS' Mood Sampler BH2ND", duration: "24:08", collection: "Production BH2ND" },
  { videoId: "larrvLIMWDk", title: "우정테스트 우정 우정 v(˶˃ ᵕ ˂˶)v | Hearts2Hearts 하츠투하츠 ’FOCUS’ Trailer BH2ND", duration: "21:29", collection: "Production BH2ND" },
  { videoId: "ITmv7JLimQI", title: "오늘은 𝓒𝓪𝓵𝓲𝓯𝓸𝓻𝓷𝓲𝓪 𝓛𝓐 𝓗𝓸𝓽 𝓰𝓲𝓻𝓵 룩을 해봤는데요?٩(^ᗜ^ )و ˎˊ˗ | Hearts2Hearts 하츠투하츠 ’FOCUS’ Jacket BH2ND", duration: "28:52", collection: "Production BH2ND" },
  { videoId: "_xqnBLjzdzQ", title: "Hearts2Hearts 하츠투하츠 ‘FOCUS’ Dance Practice BH2ND", duration: "34:48", collection: "Production BH2ND" },
  { videoId: "XVdM_RZGnok", title: "Hearts2Hearts 하츠투하츠 ‘FOCUS’ Recording BH2ND", duration: "33:17", collection: "Production BH2ND" },
  { videoId: "RE89HeUXOSM", title: "너무 예쁘쟈나~? 발레 CORE ໒꒱‧₊˚ | Hearts2Hearts 하츠투하츠 ’FOCUS’ MV BH2ND #2", duration: "28:46", collection: "Production BH2ND" },
  { videoId: "WyeJAh9iIIY", title: "나도 멋있는 걸 할 수 있는 여자다 ᕦ(ò_óˇ)ᕤ | Hearts2Hearts 하츠투하츠 ’FOCUS’ MV BH2ND #1", duration: "27:16", collection: "Production BH2ND" },
  { videoId: "qL69VSEeL5U", title: "잠깐만 바람에 날아가는 거 아니야?! ˚₊·—̳͟͞͞♡ | Hearts2Hearts 하츠투하츠 ’Pretty Please’ MV BH2ND #2", duration: "27:26", collection: "Production BH2ND" },
  { videoId: "DuaAX0i3U40", title: "This 𝓑𝓪𝓷𝓰 is 𝓜𝔂 𝓓𝓻𝓮𝓪𝓶 𝓑𝓪𝓷𝓰 ⋆｡ﾟ☁︎｡⋆｡ ﾟ☾ ﾟ｡⋆ | Hearts2Hearts 하츠투하츠 ’Pretty Please’ MV BH2ND #1", duration: "22:16", collection: "Production BH2ND" },
  { videoId: "VDNP_yS_Yr4", title: "Hearts2Hearts 하츠투하츠 ‘STYLE’ Dance Practice BH2ND", duration: "31:26", collection: "Production BH2ND" },
  { videoId: "rIdaOPJbdQ8", title: "Hearts2Hearts 하츠투하츠 ‘STYLE’ Recording BH2ND", duration: "22:03", collection: "Production BH2ND" },
  { videoId: "Fk54DzRap88", title: "여기 하츄의 사랑 하나 오더요 ˚₊‧ ʚ꒰^. .^꒱⟆ɞ ‧₊˚ | Hearts2Hearts 하츠투하츠 ’STYLE’ MV BH2ND #3", duration: "19:57", collection: "Production BH2ND" },
  { videoId: "IZFtAPpEk9I", title: "약간 첫사랑 재질~ ♡✧˚ ༘ | Hearts2Hearts 하츠투하츠 ’STYLE’ MV BH2ND #2", duration: "21:21", collection: "Production BH2ND" },
  { videoId: "DL7UNtK-Kok", title: "뀨요미 대회 참가합니다!₊하나 둘 셋 뀨우𓂃 𓈒𓏸˖*° | Hearts2Hearts 하츠투하츠 ’STYLE’ MV BH2ND #1", duration: "17:35", collection: "Production BH2ND" },
  { videoId: "_jQo1JKg5gk", title: "하츄들 기대해~ 우리 예쁘다아 (∩˃o˂∩)♡ | Hearts2Hearts 하츠투하츠 ‘STYLE’ Jacket BH2ND", duration: "20:18", collection: "Production BH2ND" },
  { videoId: "1QBBD4zEMbA", title: "Hearts2Hearts 하츠투하츠 ‘The Chase’ Recording BH2ND", duration: "15:03", collection: "Production BH2ND" },
  { videoId: "pFsf73HNL6Q", title: "Hearts2Hearts 하츠투하츠 ‘The Chase’ Dance Practice BH2ND", duration: "20:23", collection: "Production BH2ND" },
  { videoId: "3VxvujFYxek", title: "프로답게 해! 나는 해냈잖아(⸝⸝╸-╺⸝⸝) | Hearts2Hearts 하츠투하츠 ‘The Chase’ Jacket BH2ND", duration: "32:18", collection: "Production BH2ND" },
  { videoId: "ao3-xlU1H3g", title: "오늘 콘셉트는 AI 콘셉트입니다 𖠌𖥔‧₊˚ | Hearts2Hearts 하츠투하츠 ‘The Chase’ MV BH2ND #2", duration: "23:16", collection: "Production BH2ND" },
  { videoId: "X7a7XbHzIrk", title: "바람이 귀엽게 부는 곳은? ᯓᡣ𐭩 | Hearts2Hearts 하츠투하츠 ‘The Chase’ MV BH2ND #1", duration: "29:11", collection: "Production BH2ND" },
  { videoId: "dFKIabiefsY", title: "다들 조심하세요 제 날개𓂃 ࣪˖ ʚїɞ♡ | Hearts2Hearts 하츠투하츠 ‘Butterflies’ MV BH2ND", duration: "21:56", collection: "Production BH2ND", publishedAt: "2025-04-12T11:01:01Z" },
  { videoId: "0TowNuWl3Ck", title: "웃음만 잘 참았으면 좋겠습니다 ٩(^ᗜ^ )و⋆˙⟡ | Hearts2Hearts 하츠투하츠 Debut Trailer BH2ND", duration: "19:57", collection: "Production BH2ND" },
];

const VLOGS_RAW: RawVideoSeed[] = [
  { videoId: "7bkcfXCRLrY", title: "[vlog] 어머니와 제주도 여행 브이로그 🍊 | 5분 단위 스케줄 · 갈치조림 먹방 · 기니피그와의 만남 · 소품샵 투어 · 월정리 해수욕장 | 방가방가예온이 EP.2", duration: "27:13", collection: "2026 Holiday Vlog", publishedAt: "2026-11-25T11:00:09Z" },
  { videoId: "QkglQRtsXCE", title: "[vlog] 제주부터 강원도까지 먹방 브이로그🍴 (With 에이나, 예온)ㅣ제주도 여행・수영장 달리기・흑돼지 먹방・속초에서 물회 한 그릇・행복해지는 소원빌기ㅣ어느 주은 날 EP.2", duration: "20:15", collection: "2026 Holiday Vlog" },
  { videoId: "sw9LHzw8WRM", title: "[vlog]Juun family trip With. CarmenㅣChuncheon, tongkat sorak unboxing, Gangneung, spaㅣSatu Hari Juun", duration: "17:56", collection: "2026 Holiday Vlog" },
  { videoId: "x7aqs0kFNpM", title: "[vlog] 이안네 본가 & 펜션 가족 여행🚘🏠 | 셀프 메이크업 ・ 본가 룸투어 ・ 연습생 시절 추억 공개 ・ 부모님과 드라이브 ・ 수영 다이빙 ・ 불멍 | 이안에 너 있다", duration: "18:34", collection: "2026 Holiday Vlog" },
  { videoId: "fDwdwt3vC2k", title: "[vlog] 숙소 & 본가 브이로그🏠 | 송정해수욕장 구경 ・ 밀면 한 그릇 ・ 울산역 방문 ・ 아버지와 볼링 데이트 ・ 어머니와 추억의 세차장 | 방가방가예온이", duration: "20:05", collection: "2026 Holiday Vlog" },
  { videoId: "RE0k_4Ip_ns", title: "[vlog]🎢오사카 휴가 브이로그🎡 | Get Ready With Me・게 샤브샤브 먹방・유니버설 스튜디오・선물 Unboxing | Twinkle Little STELLA", duration: "18:33", collection: "2026 Holiday Vlog" },
  { videoId: "CL4UlVw4kGE", title: "[vlog] 집에서 보낸 연휴 브이로그🏠ㅣ쌍둥이랑 칸쵸깡 ・ 고양이랑 놀기 ・ 가족들과 호캉스 ・ 사랑 가득 집밥ㅣHSH (HOME SWEET HOME)", duration: "26:02", collection: "2025 Holiday Vlogs" },
  { videoId: "E4eggaqtjr8", title: "[vlog] NUNGGUIN YAAA!! ٩(ˊᗜˋ*)و 발리 연휴 브이로그🌴 | 인도네시아 음식 먹방 ・ 발리 해변 ・ 팔라벨라 첫 만남(?) | I’M A BALI GIRL𓂃𓇼", duration: "16:32", collection: "2025 Holiday Vlogs" },
  { videoId: "O130JxSAJcE", title: "[vlog] 🌊괌 가족여행 다녀왔지우🌊 | 스노클링 ・ 호텔 수영 ・ KMART 쇼핑 ・ 기념품 쇼핑 ・ 슈림프 먹방 | Berry Very Me🍓 in GUAM", duration: "24:09", collection: "2025 Holiday Vlogs" },
  { videoId: "45wZKw60NSY", title: "[vlog] 친구들이랑 VR 게임하고 ⋆˚꩜｡ 훠궈 먹는 ⟡𓌉𓇋₊˚⊹♡ 일상 브이로그", duration: "20:44", collection: "Channel Vlogs" },
  { videoId: "cyBc72zeT2A", title: "[vlog] 친구들이랑 즉석 떡볶이 먹고 𓐐𓎩 코인 노래방 가는 ✩♬ ₊˚. 일상 브이로그", duration: "17:20", collection: "Channel Vlogs" },
  { videoId: "r8dz803XitI", title: "휴일 셋로그! 오늘 쉬는 날이거든요~🏨 | 가족들과 영상 통화 ・ 캐리어 아이템 소개 ・ 말랑이 ASMR ・ 밤새 수다 | 하투하의 휴일 셋로그🎥", duration: "29:31", collection: "Channel Vlogs" },
  { videoId: "bzzPb1RJQDk", title: "갸루는 어떻게 웃는다? 갸루룩!(˶˃𐃷˂˶) 도쿄타워부터 이치란 라멘까지⋆˚࿔ | ギャルとギャル #2", duration: "19:05", collection: "Channel Vlogs" },
  { videoId: "SPx1a4JSqZ8", title: "무리! 무리데스! 갸루 메이크업 장착♡ 하라주쿠 등장⋆.໒꒱ | ギャルとギャル #1", duration: "19:53", collection: "Channel Vlogs" },
  { videoId: "v8s3kTVebj8", title: "The Clean Girls' Night in LA", duration: "18:18", collection: "Channel Vlogs" },
];

const STAGES_SPECIALS_RAW: RawVideoSeed[] = [
  { videoId: "EwZosfbK5Ec", title: "XOXO, GOS2IP GIRL", duration: "38:51", collection: "Specials & Presents", publishedAt: "2026-11-05T11:00:00Z" },
  { videoId: "XKo65ZqapTU", title: "Hearts2Hearts 하츠투하츠 'Intro + ICONIC HEART + Dance Break (2026 MAMA Ver.)' Performance Practice", duration: "3:06", collection: "Performances & Choreography", publishedAt: "2026-11-20T11:00:00Z" },
  { videoId: "9KPXhIiRn2U", title: "[#2026MAMA] Hearts2Hearts - ICONIC HEART (Korean Ver.) + RUDE! (MAMA Ver.) | Mnet 261120 방송", duration: "6:28", collection: "Performances & Choreography", publishedAt: "2026-11-20T15:00:00Z" },
  { videoId: "7HgHpGrUJB8", title: "Hearts2Hearts 하츠투하츠 'Intro + 15-LOVE + Dance Break (2026 MMA Ver.)' Performance Practice", duration: "4:00", collection: "Performances & Choreography", publishedAt: "2026-11-14T11:00:00Z" },
  { videoId: "DK_dr_n2rM4", title: "Hearts2Hearts 하츠투하츠 'ICONIC HEART (Korean Ver.)' MV", duration: "3:24", collection: "Music Video", publishedAt: "2026-10-18T09:00:00Z" },
  { videoId: "lu9GinsuyUQ", title: "Hearts2Hearts 하츠투하츠 'Next Chapter' MV", duration: "2:59", collection: "Music Video", publishedAt: "2026-10-16T09:00:00Z" },
  { videoId: "gNUMxMuxH20", title: "Hearts2Hearts 하츠투하츠 'Moonride' MV", duration: "3:14", collection: "Music Video", publishedAt: "2026-09-09T09:00:00Z" },
  { videoId: "-qQvf7517Hw", title: "Hearts2Hearts 하츠투하츠 '15-LOVE' Dance Practice", duration: "2:46", collection: "Performances & Choreography", publishedAt: "2026-08-30T11:00:00Z" },
  { videoId: "An0vA4ZLqkk", title: "Hearts2Hearts 하츠투하츠 'ICONIC HEART' Dance Practice", duration: "3:26", collection: "Performances & Choreography", publishedAt: "2026-08-13T11:00:00Z" },
  { videoId: "chl0R8C4NJ8", title: "Hearts2Hearts 하츠투하츠 'ICONIC HEART' MV", duration: "3:53", collection: "Music Video", publishedAt: "2026-08-11T09:00:00Z" },
  { videoId: "Mp6phSXWv-U", title: "Hearts2Hearts 하츠투하츠 'Lemon Tang' Dance Practice", duration: "2:56", collection: "Performances & Choreography", publishedAt: "2026-06-23T11:00:00Z" },
  { videoId: "1VqxWNwgf5Q", title: "Hearts2Hearts 하츠투하츠 'Lemon Tang' MV", duration: "3:21", collection: "Music Video", publishedAt: "2026-06-22T09:00:00Z" },
  { videoId: "RXQCY_zxz-E", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Dance Practice", duration: "3:32", collection: "Performances & Choreography", publishedAt: "2026-02-24T11:00:00Z" },
  { videoId: "F7sGJVUrkjQ", title: "Hearts2Hearts 하츠투하츠 'RUDE!' MV", duration: "3:36", collection: "Music Video", publishedAt: "2026-02-20T09:00:00Z" },
  { videoId: "Ur7aK4FvK-U", title: "Hearts2Hearts 하츠투하츠 'FOCUS' MV", duration: "3:09", collection: "Music Video", publishedAt: "2025-10-20T09:00:00Z" },
  { videoId: "ufwB9Uja_wM", title: "Hearts2Hearts 하츠투하츠 'Pretty Please' MV", duration: "3:43", collection: "Music Video", publishedAt: "2025-09-24T09:00:00Z" },
  { videoId: "n7kFRxFIPrI", title: "Hearts2Hearts 하츠투하츠 'STYLE' MV", duration: "3:44", collection: "Music Video", publishedAt: "2025-06-18T09:00:00Z" },
  { videoId: "kxUA2wwYiME", title: "Hearts2Hearts 하츠투하츠 'The Chase' MV", duration: "3:13", collection: "Music Video", publishedAt: "2025-02-24T09:00:52Z" },
  { videoId: "hJ9Wp3PO3c8", title: "Hearts2Hearts 하츠투하츠 'Butterflies' MV", duration: "3:09", collection: "Music Video", publishedAt: "2025-03-07T15:00:57Z" },
  { videoId: "GtPPT-qSXj8", title: "Hearts2Hearts 하츠투하츠 'The Chase' Performance Video", duration: "3:09", collection: "Performances & Choreography", publishedAt: "2025-03-03T09:00:14Z" },
  { videoId: "38bNr6gy4CE", title: "Hearts2Hearts 하츠투하츠 'The Chase' Dance Practice", duration: "3:08", collection: "Performances & Choreography", publishedAt: "2025-03-05T11:00:04Z" },
  { videoId: "NLjMZJKMOIc", title: "Hearts2Hearts 하츠투하츠 'STYLE' Dance Practice", duration: "3:39", collection: "Performances & Choreography", publishedAt: "2025-06-22T11:00:39Z" },
  { videoId: "1aRAmKQULmQ", title: "Hearts2Hearts 하츠투하츠 'Gee' Dance Practice (Original Song by Girls' Generation)", duration: "3:53", collection: "Performances & Choreography", publishedAt: "2025-07-25T13:00:07Z" },
  { videoId: "zbrqDulNSaA", title: "Hearts2Hearts 하츠투하츠 'Pretty Please' Dance Practice", duration: "3:36", collection: "Performances & Choreography", publishedAt: "2025-10-02T11:02:00Z" },
  { videoId: "C9McWCeK6QA", title: "Hearts2Hearts 하츠투하츠 'FOCUS' Dance Practice", duration: "3:11", collection: "Performances & Choreography", publishedAt: "2025-10-21T13:00:27Z" },
  { videoId: "JzrdmC7E1q8", title: "Hearts2Hearts JIWOO&JUUN&A-NA 'Anymotion' (Original Song by Lee Hyo Ri)", duration: "1:31", collection: "Performances & Choreography", publishedAt: "2026-01-03T13:00:37Z" },
  { videoId: "dYY2JBp_xlQ", title: "Hearts2Hearts IAN 'UP (KARINA Solo)' (Original Song by aespa)", duration: "1:36", collection: "Performances & Choreography", publishedAt: "2026-01-03T13:01:15Z" },
  { videoId: "SX2tlyF3rRQ", title: "Hearts2Hearts 하츠투하츠 'Electric Shock' Stage Rehearsal (Original Song by f(x))", duration: "2:19", collection: "Performances & Choreography", publishedAt: "2026-02-23T09:00:38Z" },
  { videoId: "7ojqbSxniCw", title: "[#MMA2026] Hearts2Hearts - 15-LOVE + RUDE! (4K)", duration: "7:38", collection: "Performances & Choreography", publishedAt: "2026-11-14T10:57:07Z" },
  { videoId: "q3bS-H0Y72I", title: "[안방1열 풀캠4K] 하츠투하츠 'Lemon Tang' (Hearts2Hearts FullCam) @2026 INKIGAYO LIVE in TOKYO", duration: "2:58", collection: "Performances & Choreography", publishedAt: "2026-10-06T04:16:26Z" },
  { videoId: "k4h0luUcr-Q", title: "Hearts2Hearts - Lemon Tang | 2026 INKIGAYO LIVE in TOKYO", duration: "2:54", collection: "Performances & Choreography", publishedAt: "2026-10-06T04:03:00Z" },
  { videoId: "gdJWyNFe4bc", title: "15-LOVE - Hearts2Hearts (하츠투하츠) | SBS 260830 방송", duration: "3:07", collection: "Performances & Choreography", publishedAt: "2026-08-30T11:50:37Z" },
  { videoId: "VZv9MFMFtVw", title: "[안방1열 풀캠4K] 하츠투하츠 '15-LOVE' (Hearts2Hearts FullCam) @SBS Inkigayo 260830", duration: "2:53", collection: "Performances & Choreography", publishedAt: "2026-08-31T07:00:01Z" },
  { videoId: "unWxdN6Mc-0", title: "[단독샷캠4K] 하츠투하츠 '15-LOVE' 단독샷 별도녹화│Hearts2Hearts ONE TAKE STAGE│@SBS Inkigayo 260830", duration: "2:52", collection: "Performances & Choreography", publishedAt: "2026-08-31T08:00:23Z" },
  { videoId: "d_fygwqkMR4", title: "[#최애직캠] Hearts2Hearts IAN (하츠투하츠 이안) – 15-LOVE | 쇼! 음악중심 | MBC260829", duration: "3:13", collection: "Performances & Choreography", publishedAt: "2026-08-31T08:56:30Z" },
  { videoId: "UI6lb4uWsR0", title: "[#최애직캠] Hearts2Hearts A-NA (하츠투하츠 에이나) – 15-LOVE | 쇼! 음악중심 | MBC260829", duration: "3:32", collection: "Performances & Choreography", publishedAt: "2026-08-31T08:56:16Z" },
  { videoId: "WxcDLTGDBgY", title: "[#음중직캠] Hearts2Hearts YE-ON (하츠투하츠 예온) – 15-LOVE FanCam | 쇼! 음악중심 | MBC260829", duration: "3:15", collection: "Performances & Choreography", publishedAt: "2026-08-31T08:54:21Z" },
  { videoId: "uqMCuxdOeGA", title: "[#음중직캠] Hearts2Hearts JUUN (하츠투하츠 주은) – 15-LOVE FanCam | 쇼! 음악중심 | MBC260829", duration: "3:10", collection: "Performances & Choreography", publishedAt: "2026-08-31T08:54:07Z" },
  { videoId: "zsUWV_F4_K4", title: "[#음중직캠] Hearts2Hearts STELLA (하츠투하츠 스텔라) – 15-LOVE FanCam | 쇼! 음악중심 | MBC260829", duration: "3:18", collection: "Performances & Choreography", publishedAt: "2026-08-31T08:53:55Z" },
  { videoId: "hiZ67HBRQZA", title: "[4K] Hearts2Hearts 하츠투하츠 'RUDE! (yunji Remix)' Visualizer (Focused Cam Ver.)", duration: "3:05", collection: "Music Video", publishedAt: "2026-04-02T04:01:02Z" },
  { videoId: "St7IWKAn-6I", title: "Hearts2Hearts 하츠투하츠 'RUDE! (Silly Silky Remix)' Visualizer (Turntable Ver.)", duration: "3:49", collection: "Music Video", publishedAt: "2026-04-02T04:00:34Z" },
  { videoId: "QwqjnAh0TDs", title: "Hearts2Hearts 하츠투하츠 'RUDE! (yunji Remix)' MV", duration: "3:11", collection: "Music Video", publishedAt: "2026-03-27T09:01:17Z" },
  { videoId: "EU8zYwRc9js", title: "Hearts2Hearts 하츠투하츠 'RUDE! (Silly Silky Remix)' MV", duration: "3:56", collection: "Music Video", publishedAt: "2026-03-27T09:00:30Z" },
  { videoId: "NNBfrX-KfkQ", title: "Hearts2Hearts 하츠투하츠 'FOCUS (sooyeon Remix)' Visualizer", duration: "2:58", collection: "Music Video", publishedAt: "2025-11-22T05:02:00Z" },
  { videoId: "1ovWlw0EiB8", title: "Hearts2Hearts 하츠투하츠 'FOCUS (Young Franco Remix)' Visualizer", duration: "4:14", collection: "Music Video", publishedAt: "2025-11-22T05:01:15Z" },
  { videoId: "mVdLdTUmlu4", title: "Hearts2Hearts 하츠투하츠 'FOCUS (Jaebin Remix)' Visualizer", duration: "3:44", collection: "Music Video", publishedAt: "2025-11-22T05:00:56Z" },
  { videoId: "Txyb_mVaPyE", title: "Hearts2Hearts 하츠투하츠 'FOCUS (DJ Seinfeld Remix)' MV", duration: "2:40", collection: "Music Video", publishedAt: "2025-11-21T05:00:40Z" },
  { videoId: "80-Q7b1qaFg", title: "Hearts2Hearts 하츠투하츠 'The Chase' Lyric Video", duration: "3:06", collection: "Specials & Presents", publishedAt: "2025-03-11T15:00:13Z" },
  { videoId: "baEB2UduZ_M", title: "Hearts2Hearts 하츠투하츠 'Butterflies' Karaoke Video", duration: "3:01", collection: "Specials & Presents", publishedAt: "2025-03-11T15:00:49Z" },
  { videoId: "FDOec4bINIQ", title: "Hearts2Hearts 'STYLE' Cheering Guide | I like your STYLE 🍀🩵", duration: "4:33", collection: "Specials & Presents", publishedAt: "2025-06-18T11:30:20Z" },
  { videoId: "AjK78uAd6pA", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Cheering Guide | S2U(하츄) 망설임은 Never 이끌린 대로 해 🩵", duration: "4:28", collection: "Specials & Presents", publishedAt: "2026-02-21T04:00:12Z" },
  { videoId: "jieRcHtQPLo", title: "[Replay] Hearts2Hearts 'STYLE' Countdown Live", duration: "55:46", collection: "Specials & Presents", publishedAt: "2025-06-25T03:00:49Z" },
  { videoId: "L_9yCj0__aI", title: "잠옷 STYLE이라서 더🍀좋🩷아🍀 | 돌들의침묵 | Hearts2Hearts(하츠투하츠) 'STYLE'", duration: "3:40", collection: "Specials & Presents", publishedAt: "2025-06-29T11:00:37Z" },
  { videoId: "PnvEADA-wuQ", title: "[SUB] 소녀들 수련회 방해하면 교관님 저숭라라 가죠 | 돌들의침묵 | Hearts2Hearts(하츠투하츠) 'STYLE'", duration: "19:43", collection: "Specials & Presents", publishedAt: "2025-06-28T11:00:46Z" },
  { videoId: "w8x0KaNUnz4", title: "Hearts2Hearts 하츠투하츠 'Next Chapter' MV Teaser", duration: "0:23", collection: "Specials & Presents", publishedAt: "2026-10-13T09:00:12Z" },
  { videoId: "vAv7P8AEJPQ", title: "Hearts2Hearts 하츠투하츠 'Moonride' MV Teaser", duration: "0:19", collection: "Specials & Presents" },
  { videoId: "MjTUDOI8yxg", title: "Hearts2Hearts 하츠투하츠 'ICONIC HEART' Mood Sampler : What are ICONIC Girls made of?", duration: "1:07", collection: "Specials & Presents" },
  { videoId: "ojh4JFizJYo", title: "Now introducing, Lemon Tang by Hearts2Hearts!", duration: "3:52", collection: "Specials & Presents" },
  { videoId: "vzJnOHBAtCo", title: "Hearts2Hearts 하츠투하츠 'Lemon Tang' Cheering Guide | S2U(하츄)와 함께라면 다 이겨, 여름 Heart 🩵", duration: "3:50", collection: "Specials & Presents" },
  { videoId: "wrdkAIreor4", title: "Hearts2Hearts 하츠투하츠 Trailer : The LemonTang Syndrome", duration: "3:13", collection: "Specials & Presents" },
  { videoId: "PQhZ6xEvnR0", title: "The Devil Wears Hearts2Hearts", duration: "21:50", collection: "Specials & Presents" },
  { videoId: "E1EvouIFgi8", title: "2026 Hearts2Hearts FANMEETING 'HEARTS 2 HOUSE' Recap Video", duration: "2:30", collection: "Specials & Presents" },
  { videoId: "K70zrYppVas", title: "2026 Hearts2Hearts ❮HEARTS 2 HOUSE❯ Official Trailer", duration: "0:35", collection: "Specials & Presents" },
  { videoId: "aPIaUj2Bnqg", title: "나눈야! 원숭이들 중에서 카하장 예뿐 노숭~이🙊 하투하들의 뀨여운 미니미들을 소개합니다⋆˙✮ ⋆.⁠♡˚ | Introducing Hearts2Hearts Plushies", duration: "24:38", collection: "Specials & Presents" },
  { videoId: "9V3t4N6tvMc", title: "Hearts2Hearts : 하츄컴퍼니 직원 행동 지침서 | How to Behave When the Heart is Missing", duration: "1:50", collection: "Specials & Presents" },
  { videoId: "0pmDQ1iovVo", title: "Hearts2Hearts 하츠투하츠 'FOCUS' Cheering Guide | I cannot focus on anything but S2U(하츄) 🩵", duration: "3:41", collection: "Specials & Presents" },
  { videoId: "ff6se09_pVw", title: "2026 Hearts2Hearts SEASON’S GREETINGS VIDEO TEASER", duration: "1:49", collection: "Specials & Presents" },
  { videoId: "SngpMKBb5Gc", title: "Hearts2Hearts 하츠투하츠 'FOCUS' Mood Sampler #2 | Chapter 2. Hard2Hide", duration: "0:45", collection: "Specials & Presents" },
  { videoId: "fKFJMwIzZOY", title: "Hearts2Hearts 하츠투하츠 'FOCUS' Mood Sampler #1 | Chapter 1. How2getHearts", duration: "1:06", collection: "Specials & Presents" },
  { videoId: "tPNGxVu5d68", title: "Hearts2Hearts 하츠투하츠 'FOCUS' Trailer", duration: "1:34", collection: "Specials & Presents" },
  { videoId: "q-uF3WtQWow", title: "어디서도 볼 수 없던 8인 8색 REAL한 매력 | [ Chat Hearts2Hearts ] CHARACTER TEASER", duration: "4:45", collection: "Specials & Presents" },
  { videoId: "ANK7KJbaymk", title: "Hearts2Hearts의 좌충우돌 첫 예능 리얼리티 | [ Chat Hearts2Hearts ] MAIN TEASER", duration: "1:02", collection: "Specials & Presents" },
  { videoId: "Emrj9p8Ovig", title: "Hearts2Hearts Debut Fan Showcase 〈Chase Our Hearts〉 (Full Ver.)", duration: "1:24:08", collection: "Specials & Presents" },
  { videoId: "3ycS2cJvAN4", title: "Hearts2Hearts 'The Chase' Cheering Guide | You love The Chase 🍀🩵", duration: "4:12", collection: "Specials & Presents" },
  { videoId: "blSCP-wFWUI", title: "Hearts2Hearts 하츠투하츠 'The Chase' Mood Sampler", duration: "0:38", collection: "Specials & Presents" },
  { videoId: "clVrZJeuqqk", title: "˗ˋˏϟˎˊ˗ ☎ 𖡬 𖤐 | Hearts2Hearts", duration: "2:13", collection: "Specials & Presents" },
  { videoId: "QttkpndZXoI", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Mood Sampler #STELLA #스텔라", duration: "0:25", collection: "Specials & Presents" },
  { videoId: "QCJqdtgoFEM", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Mood Sampler #JIWOO #지우", duration: "0:25", collection: "Specials & Presents" },
  { videoId: "0cy6wsUjbC0", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Mood Sampler #YUHA #유하", duration: "0:23", collection: "Specials & Presents" },
  { videoId: "Mf2MbILK200", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Mood Sampler #IAN #이안", duration: "0:34", collection: "Specials & Presents" },
  { videoId: "PArwInNjZ4A", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Mood Sampler #A_NA #에이나", duration: "0:21", collection: "Specials & Presents" },
  { videoId: "OMyCbdH3KTY", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Mood Sampler #JUUN #주은", duration: "0:26", collection: "Specials & Presents" },
  { videoId: "i8c1SXtMr2k", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Mood Sampler #CARMEN #카르멘", duration: "0:21", collection: "Specials & Presents" },
  { videoId: "bcDV__7_lpE", title: "Hearts2Hearts 하츠투하츠 'RUDE!' Mood Sampler #YE_ON #예온", duration: "0:26", collection: "Specials & Presents", publishedAt: "2026-02-19T15:02:25Z" },
];

const ALL_EIGHT_MEMBERS = [
  "JIWOO",
  "CARMEN",
  "YUHA",
  "STELLA",
  "JUUN",
  "A-NA",
  "IAN",
  "YE-ON",
];

export const WATCH_SERIES: WatchSeries[] = [
  {
    slug: "hearts-chase",
    title: "Hearts Chase",
    nativeTitle: "하츠체이스",
    category: "Variety",
    releaseYear: "2025",
    maturityRating: "ALL",
    qualityTag: "HD",
    genres: ["Korean Variety", "Ensemble Games", "Debut Era"],
    audioSubtitleInfo: "Korean · Official Subtitles",
    cast: ALL_EIGHT_MEMBERS,
    tagline: "Flagship 8-member variety series — games, survival missions, and chaotic teamwork.",
    description:
      "Hearts2Hearts' signature 20-episode variety show spanning museum critiques, music quizzes, Everland picnics, MBTI swaps, haunted missions, dessert battles, and RUNNING DEAD survival.",
    playlistIds: [{ label: "Hearts Chase", id: "PLHhitGId-8_-qN8hVnfORFmmanYP3jSkB" }],
    heroVideoId: "Kj89aHCOcCg",
    accentColor: "#E50914",
    episodes: sortEpisodesNumerically(buildEpisodes("hearts-chase", "Hearts Chase", HEARTS_CHASE_RAW), "asc"),
  },
  {
    slug: "two-three-h2h",
    title: "Two Three H2H",
    nativeTitle: "둘셋하투하",
    category: "Variety",
    releaseYear: "2025–2026",
    maturityRating: "ALL",
    qualityTag: "HD",
    genres: ["Korean Variety", "Superpower Race", "Retreats"],
    audioSubtitleInfo: "Korean · Official Subtitles",
    cast: ALL_EIGHT_MEMBERS,
    tagline: "Revamped variety adventures — all-night trips, superpower races, and campus games.",
    description:
      "Beginning from the EP.0 planning meeting, Two Three H2H follows all eight members through 1-night-2-day trips, ICONIC POWER RACE name-tag battles, mythology games, and school specials.",
    playlistIds: [{ label: "둘셋하투하", id: "PLHhitGId-8_96Mutvd_sIurOZ9ueBrL-3" }],
    heroVideoId: "pw83vg3mW-4",
    accentColor: "#E50914",
    episodes: sortEpisodesNumerically(buildEpisodes("two-three-h2h", "Two Three H2H (둘셋하투하)", TWO_THREE_H2H_RAW), "asc"),
  },
  {
    slug: "s2cret-diary",
    title: "S2cret Diary",
    nativeTitle: "시크릿 다이어리",
    category: "Reality & Travel",
    releaseYear: "2025–2026",
    maturityRating: "ALL",
    qualityTag: "HD",
    genres: ["Travel Reality", "Friendship Diary", "Global Tours"],
    audioSubtitleInfo: "Korean · Official Subtitles",
    cast: ALL_EIGHT_MEMBERS,
    tagline: "Intimate travel diaries across Jeju, Tokyo, Macau, and Hong Kong.",
    description:
      "A cozy travel and friendship diary series capturing Hearts2Hearts' first Jeju Island getaway, BFF ring crafting, Tokyo adventures, Macau egg-tart stops, and Hong Kong night views.",
    playlistIds: [{ label: "S2cret Diary", id: "PLHhitGId-8_8qk290cECozARss-80la1H" }],
    heroVideoId: "kmg3SEosPAs",
    accentColor: "#E50914",
    episodes: sortEpisodesNumerically(buildEpisodes("s2cret-diary", "S2cret Diary", S2CRET_DIARY_RAW), "asc"),
  },
  {
    slug: "crunchy-hearts",
    title: "Crunchy Hearts",
    nativeTitle: "크런치 하츠",
    category: "Variety",
    releaseYear: "2025–2026",
    maturityRating: "ALL",
    qualityTag: "HD",
    genres: ["Unit Chemistry", "MV Commentary", "ASMR & Food"],
    audioSubtitleInfo: "Korean · Official Subtitles",
    cast: ALL_EIGHT_MEMBERS,
    tagline: "Unit pairings, MV commentaries, ASMR, cafe tours, and spontaneous challenges.",
    description:
      "Bite-sized unit episodes featuring official MV commentaries for 'The Chase', 'STYLE', and 'FOCUS', Carmen's sunny tour, bakery/matcha tastings, Han River ramen, and bowling battles.",
    playlistIds: [{ label: "Crunchy Hearts", id: "PLHhitGId-8_97cfBuqzBvk7GcQmnj8nGk" }],
    heroVideoId: "4sNQ7h86FN0",
    accentColor: "#E50914",
    episodes: sortEpisodesNumerically(buildEpisodes("crunchy-hearts", "Crunchy Hearts", CRUNCHY_HEARTS_RAW), "asc"),
  },
  {
    slug: "bh2nd",
    title: "BH2ND — Daily & Production",
    nativeTitle: "비하인드",
    category: "Docu-Behind",
    releaseYear: "2025–2026",
    maturityRating: "ALL",
    qualityTag: "HD",
    genres: ["Docu-Series", "Backstage", "Recording Studio"],
    audioSubtitleInfo: "Korean · Official Subtitles",
    cast: ALL_EIGHT_MEMBERS,
    tagline: "Complete behind-the-scenes archive across music shows, tours, recordings, and MV sets.",
    description:
      "Over 100 official behind-the-scenes episodes split across two official channel collections: Daily BH2ND (global tours, award shows, fanmeetings) and Production BH2ND (MV shoots, studio recordings, dance practices).",
    playlistIds: [
      { label: "Daily BH2ND", id: "PLHhitGId-8_8Nad5Dc8ManzhEKDkRuocT" },
      { label: "Production BH2ND", id: "PLHhitGId-8_8WSp0-1ZRQOPTEmrzYP1l7" },
    ],
    heroVideoId: "uyHkwnkTVwU",
    accentColor: "#E50914",
    episodes: buildEpisodes("bh2nd", "BH2ND", [...BH2ND_DAILY_RAW, ...BH2ND_PRODUCTION_RAW]),
  },
  {
    slug: "solo-unit-vlogs",
    title: "Solo & Unit Member Vlogs",
    nativeTitle: "브이로그",
    category: "Member Vlogs",
    releaseYear: "2025–2026",
    maturityRating: "ALL",
    qualityTag: "HD",
    genres: ["Personal Vlogs", "Holiday Trips", "Daily Life"],
    audioSubtitleInfo: "Korean · Indonesian · English",
    cast: ALL_EIGHT_MEMBERS,
    tagline: "Personal holiday trips, family hometown visits, and everyday member camcorders.",
    description:
      "Follow individual and unit vlogs from Jeju, Chuncheon, Osaka, Bali, and Guam—including Ye-on's Bangga Bangga, Juun & Carmen's Satu Hari Juun, Ian's family trip, Stella in Osaka, and Jiwoo in Guam.",
    playlistIds: [
      { label: "2026 Holiday Vlog", id: "PLHhitGId-8_8TW3vys4E3FzvSv_9MdzBZ" },
      { label: "2025 Holiday Vlogs", id: "PLHhitGId-8__gcNOZQPcYfNveOb81iq32" },
    ],
    heroVideoId: "7bkcfXCRLrY",
    accentColor: "#E50914",
    episodes: buildEpisodes("solo-unit-vlogs", "Solo & Unit Member Vlogs", VLOGS_RAW),
  },
  {
    slug: "stages-specials",
    title: "Stages, MVs & Specials",
    nativeTitle: "퍼포먼스 & 스페셜",
    category: "Stages & Specials",
    releaseYear: "2025–2026",
    maturityRating: "ALL",
    qualityTag: "HD",
    genres: ["Music Videos", "Dance Practices", "Award Show Stages"],
    audioSubtitleInfo: "Korean · Japanese · Official Audio",
    cast: ALL_EIGHT_MEMBERS,
    tagline: "Official music videos, MAMA & MMA dance practices, and Hearts2Hearts special films.",
    description:
      "From 'Next Chapter', 'ICONIC HEART', and 'Lemon Tang' music videos to 2026 MAMA & MMA award-stage choreography practices and special variety films like XOXO, GOS2IP GIRL.",
    playlistIds: [
      { label: "Performances & Choreography", id: "PLHhitGId-8__Axy6uacn8BCbYjaXANXvS" },
      { label: "Music Video", id: "PLHhitGId-8_-sCicpHzfnttPCOEId8IY_" },
    ],
    heroVideoId: "XKo65ZqapTU",
    accentColor: "#E50914",
    episodes: buildEpisodes("stages-specials", "Stages, MVs & Specials", STAGES_SPECIALS_RAW),
  },
];

export const ALL_WATCH_EPISODES: WatchEpisode[] = WATCH_SERIES.flatMap((s) => s.episodes);

export const INITIAL_WATCH_SHORTS: WatchShort[] = [
  {
    videoId: "K__nUt-0LRo",
    title: "오래도록 이 순간에 #Hearts2Hearts #하츠투하츠 #H2H",
    publishedAt: "2026-11-30T11:00:00Z",
    viewCountText: "New",
    members: [],
    thumbnailPortrait: "https://i.ytimg.com/vi/K__nUt-0LRo/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/K__nUt-0LRo/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/K__nUt-0LRo",
  },
  {
    videoId: "Go_sDOGHseI",
    title: "1 더하기 1은? #Hearts2Hearts #하츠투하츠 #H2H #A_NA #IAN",
    publishedAt: "2026-11-30T10:00:00Z",
    viewCountText: "49K views",
    members: ["A-NA", "IAN"],
    thumbnailPortrait: "https://i.ytimg.com/vi/Go_sDOGHseI/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/Go_sDOGHseI/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/Go_sDOGHseI",
  },
  {
    videoId: "fBXu9uERsHY",
    title: "뿌리지마앙 #Hearts2Hearts #하츠투하츠 #CARMEN #JIWOO #YUHA",
    publishedAt: "2026-11-29T10:00:00Z",
    viewCountText: "280K views",
    members: ["JIWOO", "CARMEN", "YUHA"],
    thumbnailPortrait: "https://i.ytimg.com/vi/fBXu9uERsHY/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/fBXu9uERsHY/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/fBXu9uERsHY",
  },
  {
    videoId: "dpbw2HRgO4M",
    title: "미안이제곶감라고하면단감?지금이게몇시야홍시야연시야괜찮으세요손? #YUHA #YE_ON",
    publishedAt: "2026-11-28T10:00:00Z",
    viewCountText: "725K views",
    members: ["YUHA", "YE-ON"],
    thumbnailPortrait: "https://i.ytimg.com/vi/dpbw2HRgO4M/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/dpbw2HRgO4M/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/dpbw2HRgO4M",
  },
  {
    videoId: "MKD3h-sTkQg",
    title: "맞지 #Hearts2Hearts #하츠투하츠 #H2H #IAN #이안",
    publishedAt: "2026-11-27T10:00:00Z",
    viewCountText: "279K views",
    members: ["IAN"],
    thumbnailPortrait: "https://i.ytimg.com/vi/MKD3h-sTkQg/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/MKD3h-sTkQg/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/MKD3h-sTkQg",
  },
  {
    videoId: "RIZMBX8F07A",
    title: "너랑ㅎㅎ #Hearts2Hearts #하츠투하츠 #H2H #JIWOO #JUUN",
    publishedAt: "2026-11-26T10:00:00Z",
    viewCountText: "482K views",
    members: ["JIWOO", "JUUN"],
    thumbnailPortrait: "https://i.ytimg.com/vi/RIZMBX8F07A/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/RIZMBX8F07A/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/RIZMBX8F07A",
  },
  {
    videoId: "LggaG2xwBAY",
    title: "아진짜 #Hearts2Hearts #하츠투하츠 #H2H #A_NA #에이나",
    publishedAt: "2026-11-26T08:00:00Z",
    viewCountText: "303K views",
    members: ["A-NA"],
    thumbnailPortrait: "https://i.ytimg.com/vi/LggaG2xwBAY/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/LggaG2xwBAY/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/LggaG2xwBAY",
  },
  {
    videoId: "kRowbbEGLQM",
    title: "흥 #Hearts2Hearts #하츠투하츠 #JUUN #A_NA #IAN",
    publishedAt: "2026-11-25T10:00:00Z",
    viewCountText: "5.1M views",
    members: ["JUUN", "A-NA", "IAN"],
    thumbnailPortrait: "https://i.ytimg.com/vi/kRowbbEGLQM/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/kRowbbEGLQM/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/kRowbbEGLQM",
  },
  {
    videoId: "hzCQHMoTkMA",
    title: "주먹 맛 좀 볼래 #Hearts2Hearts #CARMEN #YUHA #YE_ON",
    publishedAt: "2026-11-25T08:00:00Z",
    viewCountText: "510K views",
    members: ["CARMEN", "YUHA", "YE-ON"],
    thumbnailPortrait: "https://i.ytimg.com/vi/hzCQHMoTkMA/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/hzCQHMoTkMA/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/hzCQHMoTkMA",
  },
  {
    videoId: "IIRN08ad7TM",
    title: "チューしよ~♥︎ #Hearts2Hearts #H2H #JIWOO #STELLA",
    publishedAt: "2026-11-24T10:00:00Z",
    viewCountText: "360K views",
    members: ["JIWOO", "STELLA"],
    thumbnailPortrait: "https://i.ytimg.com/vi/IIRN08ad7TM/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/IIRN08ad7TM/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/IIRN08ad7TM",
  },
  {
    videoId: "L9CDkoGpVdw",
    title: "어떻게 그래? #Hearts2Hearts #하츠투하츠 #H2H #A_NA #에이나",
    publishedAt: "2026-11-24T08:00:00Z",
    viewCountText: "465K views",
    members: ["A-NA"],
    thumbnailPortrait: "https://i.ytimg.com/vi/L9CDkoGpVdw/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/L9CDkoGpVdw/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/L9CDkoGpVdw",
  },
  {
    videoId: "aBbpRLuM3uc",
    title: "기억하고 싶어 #Hearts2Hearts #하츠투하츠 #H2H",
    publishedAt: "2026-11-23T10:00:00Z",
    viewCountText: "175K views",
    members: [],
    thumbnailPortrait: "https://i.ytimg.com/vi/aBbpRLuM3uc/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/aBbpRLuM3uc/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/aBbpRLuM3uc",
  },
  {
    videoId: "R0GHUJWxZEg",
    title: "쌤몰래 dab #Hearts2Hearts #하츠투하츠 #H2H",
    publishedAt: "2026-11-23T08:00:00Z",
    viewCountText: "618K views",
    members: [],
    thumbnailPortrait: "https://i.ytimg.com/vi/R0GHUJWxZEg/oar2.jpg",
    thumbnailFallback: "https://i.ytimg.com/vi/R0GHUJWxZEg/hq720.jpg",
    youtubeUrl: "https://www.youtube.com/shorts/R0GHUJWxZEg",
  },
];

export const RECENTLY_ADDED_VIDEO_IDS = [
  "pw83vg3mW-4",
  "uyHkwnkTVwU",
  "7bkcfXCRLrY",
  "Dl23K3PGiI4",
  "QkglQRtsXCE",
  "XKo65ZqapTU",
  "yRwImzwPuuA",
  "NIVIoNmurJs",
  "7HgHpGrUJB8",
  "OSs7tSLzIRY",
  "EwZosfbK5Ec",
  "yKsGhsb97u4",
];

export const FEATURED_SPOTLIGHT_VIDEO_IDS = [
  "pw83vg3mW-4",
  "uyHkwnkTVwU",
  "7bkcfXCRLrY",
  "EwZosfbK5Ec",
  "XKo65ZqapTU",
  "Ay7nG31ayEM",
  "E9aYK1-8m04",
  "R6Wz7CSLxTc",
  "iHNHdNlSWxA",
  "E4eggaqtjr8",
];

export function getSeriesBySlug(slug: string): WatchSeries | undefined {
  return WATCH_SERIES.find((s) => s.slug === slug);
}

export function getEpisodeByVideoId(videoId: string): WatchEpisode | undefined {
  return ALL_WATCH_EPISODES.find((ep) => ep.videoId === videoId);
}

export function getAdjacentEpisodes(videoId: string): {
  prev: WatchEpisode | null;
  next: WatchEpisode | null;
  series: WatchSeries | null;
} {
  const episode = getEpisodeByVideoId(videoId);
  if (!episode) return { prev: null, next: null, series: null };
  const series = getSeriesBySlug(episode.seriesSlug) ?? null;
  if (!series) return { prev: null, next: null, series: null };
  const idx = series.episodes.findIndex((e) => e.videoId === videoId);
  return {
    prev: idx > 0 ? series.episodes[idx - 1] : null,
    next: idx >= 0 && idx < series.episodes.length - 1 ? series.episodes[idx + 1] : null,
    series,
  };
}
