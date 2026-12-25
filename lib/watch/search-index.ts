import { ALL_WATCH_EPISODES, type WatchEpisode, type WatchSeries } from "@/lib/watch/catalog";
import { CURATED_HEARTFLIX_SHELVES, getCuratedItemTitle } from "@/lib/watch/curated-shelves";

export type VibeTag =
  | "chaos"
  | "chill"
  | "mukbang"
  | "heartwarming"
  | "competitive"
  | "behind"
  | "stage"
  | "sleep";

export interface IndexedVideo {
  id: string;
  title: string;
  series: string;
  seriesSlug: string;
  duration: string;
  durationSec: number;
  era: string;
  subs: ("EN" | "ID")[];
  members: string[];
  vibes: VibeTag[];
  tags: string[];
  thumbnail: string;
  releaseDate?: string;
}

const SYNONYMS: Record<string, string[]> = {
  ngakak: ["chaos", "lucu", "funny", "comedy", "game", "laugh"],
  lucu: ["chaos", "ngakak", "funny", "comedy"],
  funny: ["chaos", "ngakak", "lucu", "comedy"],
  makan: ["mukbang", "food", "kuliner", "snack", "cafe", "bakery", "ramen", "eat"],
  food: ["mukbang", "makan", "snack", "cafe"],
  santai: ["chill", "vlog", "calm", "sleep", "travel"],
  tidur: ["sleep", "chill", "asmr", "calm"],
  indo: ["id", "indonesia", "jakarta", "bali"],
  indonesia: ["id", "indo", "jakarta", "bali"],
  ot8: ["all", "full"],
  yeon: ["ye-on"],
  ana: ["a-na"],
  bts: ["behind", "bh2nd", "recording", "practice"],
  dance: ["stage", "practice", "choreography", "performance"],
  panggung: ["stage", "mama", "mma", "live", "performance"],
  liburan: ["vlog", "travel", "trip", "holiday", "bali", "kyoto", "jeju", "osaka", "guam"],
};

export const VIBE_CHIPS: { id: VibeTag | "sub-id"; label: string; emoji: string; query: string }[] = [
  { id: "chaos", label: "Chaos / Ngakak", emoji: "😂", query: "chaos" },
  { id: "mukbang", label: "Mukbang / Makan", emoji: "🍜", query: "mukbang" },
  { id: "chill", label: "Chill / Vlog", emoji: "🌙", query: "chill" },
  { id: "stage", label: "Stage / MV", emoji: "🎤", query: "stage" },
  { id: "behind", label: "Behind", emoji: "🎬", query: "behind" },
  { id: "competitive", label: "Game / Battle", emoji: "🏆", query: "competitive" },
  { id: "sub-id", label: "Sub ID", emoji: "🇮🇩", query: "indonesia" },
];

export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .replace(/[-_]/g, "")
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function expandQueryTokens(rawQuery: string): string[][] {
  const tokens = normalizeText(rawQuery).split(" ").filter(Boolean);
  return tokens.map((token) => {
    const extra = SYNONYMS[token] ?? [];
    return Array.from(new Set([token, ...extra.map(normalizeText)]));
  });
}

function inferVibesAndTags(title: string, series: string, extraTags: string[] = []): {
  vibes: VibeTag[];
  tags: string[];
  era: string;
} {
  const hay = `${title} ${series} ${extraTags.join(" ")}`.toLowerCase();
  const vibes = new Set<VibeTag>();
  const tags = new Set<string>(extraTags.map((t) => t.toLowerCase()));

  if (/race|game|mafia|quiz|battle|survival|running|마블|게임|배틀|퀴즈|초능력|대소동|좀비|공포|웃음|혼돈|대환장/.test(hay)) {
    vibes.add("chaos");
    vibes.add("competitive");
    tags.add("game");
    tags.add("ngakak");
  }
  if (/mukbang|food|eat|snack|cookie|cake|matcha|ramen|bakery|hot pot|egg tart|디저트|먹방|라면|케이크|말차|간식|카페|맛집|음식/.test(hay)) {
    vibes.add("mukbang");
    tags.add("makan");
    tags.add("food");
  }
  if (/vlog|trip|holiday|bali|kyoto|jeju|osaka|guam|tokyo|hong kong|macau|paris|travel|브이로그|여행|휴일|휴가|산책|야경/.test(hay)) {
    vibes.add("chill");
    vibes.add("heartwarming");
    tags.add("vlog");
    tags.add("liburan");
    tags.add("santai");
  }
  if (/asmr|slime|sleep|diary|ring|bff|family|엄마|부모님|가족|추억|진대|숙면/.test(hay)) {
    vibes.add("sleep");
    vibes.add("heartwarming");
    tags.add("tidur");
    tags.add("asmr");
  }
  if (/bh2nd|behind|recording|jacket|trailer|commentary|photoshoot|비하인드|메이킹/.test(hay)) {
    vibes.add("behind");
    tags.add("behind");
    tags.add("bts");
  }
  if (/mv|dance|practice|performance|stage|mama|mma|inkigayo|musiccore|fancam|직캠|풀캠|무대|가요|showcase/.test(hay)) {
    vibes.add("stage");
    tags.add("stage");
    tags.add("dance");
  }
  if (/jakarta|bali|indonesia|enak|satu hari|nungguin|irene|afif/.test(hay)) {
    tags.add("indonesia");
    tags.add("id");
  }
  if (/karaoke|노래방/.test(hay)) tags.add("karaoke");

  let era = "H2H";
  if (/iconic heart|next chapter|moonride|mama 2026|2026 mama|2026 mma|kyoto|jeju/.test(hay)) era = "ICONIC HEART";
  else if (/lemon tang|15-love|okinawa|summer/.test(hay)) era = "Lemon Tang";
  else if (/rude!|rude\b|hearts 2 house|jakarta|usa|la\b|new york/.test(hay)) era = "RUDE!";
  else if (/focus|pretty please|apple pie/.test(hay)) era = "FOCUS";
  else if (/style/.test(hay)) era = "STYLE";
  else if (/the chase|butterflies|debut|데뷔/.test(hay)) era = "The Chase";

  if (vibes.size === 0) vibes.add("chill");
  return { vibes: Array.from(vibes), tags: Array.from(tags), era };
}

export function buildSearchableIndex(): IndexedVideo[] {
  const seen = new Set<string>();
  const list: IndexedVideo[] = [];

  for (const shelf of CURATED_HEARTFLIX_SHELVES) {
    for (const item of shelf.items) {
      if (!item.youtubeId || seen.has(item.youtubeId)) continue;
      seen.add(item.youtubeId);
      const title = getCuratedItemTitle(item, false);
      const meta = inferVibesAndTags(title, shelf.title.en, item.tags);
      const durParts = (item.duration || "0:00").split(":").map(Number);
      const durationSec =
        durParts.length === 2
          ? durParts[0] * 60 + durParts[1]
          : durParts.length === 3
            ? durParts[0] * 3600 + durParts[1] * 60 + durParts[2]
            : (item.durationMinutes ?? 0) * 60;
      const subs: ("EN" | "ID")[] = [];
      if (item.subtitles.includes("EN") || item.subtitles.includes("CC")) subs.push("EN");
      if (item.subtitles.includes("ID") || item.isIndonesiaCollab) subs.push("ID");
      list.push({
        id: item.youtubeId,
        title,
        series: shelf.title.en,
        seriesSlug: shelf.id === "holiday-vlogs-2026" ? "solo-unit-vlogs" : "two-three-h2h",
        duration: item.duration || "0:00",
        durationSec,
        era: item.era || meta.era,
        subs,
        members: item.featuredMembers.map((m) => m.toLowerCase()),
        vibes: meta.vibes,
        tags: meta.tags,
        thumbnail: `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
        releaseDate: item.releaseDate,
      });
    }
  }

  for (const ep of ALL_WATCH_EPISODES) {
    if (seen.has(ep.videoId)) continue;
    seen.add(ep.videoId);
    const meta = inferVibesAndTags(ep.title, ep.seriesTitle, ep.collection ? [ep.collection] : []);
    const isId =
      /jakarta|bali|indonesia|enak|satu hari|nungguin/i.test(ep.title) ||
      ep.seriesSlug === "solo-unit-vlogs";
    list.push({
      id: ep.videoId,
      title: ep.title,
      series: ep.seriesTitle,
      seriesSlug: ep.seriesSlug,
      duration: ep.duration,
      durationSec: ep.durationSeconds,
      era: meta.era,
      subs: isId ? ["EN", "ID"] : ["EN"],
      members: (ep.members ?? []).map((m) => m.toLowerCase()),
      vibes: meta.vibes,
      tags: meta.tags,
      thumbnail: ep.thumbnailFallback,
      releaseDate: ep.publishedAt?.slice(0, 10),
    });
  }

  return list;
}

function editDistanceAtMostOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  let j = 0;
  let diffs = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
    } else {
      diffs++;
      if (diffs > 1) return false;
      if (a.length > b.length) i++;
      else if (b.length > a.length) j++;
      else {
        i++;
        j++;
      }
    }
  }
  return diffs + (a.length - i) + (b.length - j) <= 1;
}

function tokenMatches(haystack: string, words: string[], candidates: string[]): boolean {
  for (const cand of candidates) {
    if (!cand) continue;
    if (haystack.includes(cand)) return true;
    if (cand.length >= 4) {
      for (const w of words) {
        if (w.length >= 4 && editDistanceAtMostOne(cand, w)) return true;
      }
    }
  }
  return false;
}

export function searchWatchSmart(
  rawQuery: string,
  seriesList: WatchSeries[],
  episodesList: WatchEpisode[],
): {
  matchedSeries: WatchSeries[];
  matchedEpisodes: WatchEpisode[];
} {
  const trimmed = rawQuery.trim();
  if (!trimmed) return { matchedSeries: [], matchedEpisodes: [] };

  const tokenGroups = expandQueryTokens(trimmed);
  const indexMap = new Map(buildSearchableIndex().map((x) => [x.id, x]));

  const matchedSeries = seriesList.filter((s) => {
    const hay = normalizeText(`${s.title} ${s.nativeTitle ?? ""} ${s.category} ${s.genres.join(" ")} ${s.tagline}`);
    const words = hay.split(" ").filter(Boolean);
    return tokenGroups.every((group) => tokenMatches(hay, words, group));
  });

  const matchedEpisodes = episodesList.filter((ep) => {
    const idx = indexMap.get(ep.videoId);
    const hay = normalizeText(
      `${ep.title} ${ep.seriesTitle} ${ep.collection ?? ""} ${(ep.members ?? []).join(" ")} ${
        idx ? `${idx.vibes.join(" ")} ${idx.tags.join(" ")} ${idx.subs.join(" ")} ${idx.era}` : ""
      }`,
    );
    const words = hay.split(" ").filter(Boolean);
    return tokenGroups.every((group) => tokenMatches(hay, words, group));
  });

  return { matchedSeries, matchedEpisodes };
}

export function getLocalFallbackRecommendations(
  prompt: string,
  activeProfile?: string,
  watchedIds: string[] = [],
): {
  intro: string;
  picks: { id: string; reason: string }[];
} {
  const catalog = buildSearchableIndex();
  const watchedSet = new Set(watchedIds);
  const tokenGroups = expandQueryTokens(prompt);
  const wantsShort = /singkat|pendek|15|10|cepat|short/i.test(prompt);
  const wantsMeal = /makan|mie|lunch|dinner|mukbang|20|30/i.test(prompt);
  const wantsSubId = /sub\s*id|indo|bahasa/i.test(prompt);

  const scored = catalog
    .map((item) => {
      let score = 0;
      const hay = normalizeText(
        `${item.title} ${item.series} ${item.members.join(" ")} ${item.vibes.join(" ")} ${item.tags.join(" ")} ${item.era} ${item.subs.join(" ")}`,
      );
      const words = hay.split(" ").filter(Boolean);

      for (const group of tokenGroups) {
        if (tokenMatches(hay, words, group)) score += 4;
      }
      if (wantsShort && item.durationSec > 0 && item.durationSec <= 900) score += 3;
      if (wantsMeal && item.durationSec >= 900 && item.durationSec <= 2400) score += 3;
      if (wantsSubId && item.subs.includes("ID")) score += 4;
      if (
        activeProfile &&
        activeProfile !== "s2u" &&
        activeProfile !== "Guest" &&
        item.members.includes(activeProfile.toLowerCase())
      ) {
        score += 2.5;
      }
      if (watchedSet.has(item.id)) score -= 2;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored.slice(0, 4).map(({ item }) => ({
    id: item.id,
    reason: `Cocok buat mood "${item.vibes.slice(0, 2).join(" · ")}" (${item.duration !== "0:00" ? item.duration : item.era}).`,
  }));

  return {
    intro: "Ini rekomendasi pilihan cepat dari katalog Heartflix buat kamu:",
    picks: top,
  };
}
