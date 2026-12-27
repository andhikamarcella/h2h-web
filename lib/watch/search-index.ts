import {
  ALL_WATCH_EPISODES,
  type WatchEpisode,
  type WatchSeries,
  type WatchShort,
} from "@/lib/watch/catalog";
import { CURATED_HEARTFLIX_SHELVES, getCuratedItemTitle } from "@/lib/watch/curated-shelves";
import {
  CARRD_EXTRA_SERIES,
  CARRD_GROUP_LABELS,
  type CarrdCollectionGroup,
} from "@/lib/watch/carrd-collections";
import { SERIES_POSTER_MAP } from "@/lib/watch/heartsflix-assets";

export type VibeTag =
  | "chaos"
  | "chill"
  | "mukbang"
  | "heartwarming"
  | "competitive"
  | "behind"
  | "stage"
  | "sleep";

export type SearchCategoryFilter =
  | "all"
  | "originals"
  | "variety"
  | "performances"
  | "music-shows"
  | "weverse"
  | "indonesia"
  | "misc"
  | "eras";

export interface IndexedVideo {
  id: string;
  title: string;
  series: string;
  seriesSlug: string;
  href: string;
  external?: boolean;
  category: SearchCategoryFilter;
  episodeNumber?: string;
  duration: string;
  durationSec: number;
  era: string;
  subs: ("EN" | "ID")[];
  members: string[];
  vibes: VibeTag[];
  tags: string[];
  thumbnail: string;
  releaseDate?: string;
  youtubeId?: string;
}

export interface SearchableCollection {
  id: string;
  title: string;
  subtitle: string;
  poster: string;
  href: string;
  episodeCount: number;
  category: SearchCategoryFilter;
  badge: string;
  searchHaystack: string;
}

export interface ParsedSearchIntent {
  rawQuery: string;
  cleanTokens: string[];
  members: string[];
  episodeNum: string | null;
  maxDurationSec: number | null;
  wantsSubId: boolean;
  wantsIndonesia: boolean;
  wantsShorts: boolean;
  detectedCategory: SearchCategoryFilter | null;
  detectedEra: string | null;
  detectedBadges: string[];
}

const MEMBER_ALIASES: Record<string, string> = {
  jiwoo: "jiwoo",
  지우: "jiwoo",
  carmen: "carmen",
  카르멘: "carmen",
  yuha: "yuha",
  유하: "yuha",
  stella: "stella",
  스텔라: "stella",
  juun: "juun",
  주은: "juun",
  "a-na": "a-na",
  ana: "a-na",
  에이나: "a-na",
  ian: "ian",
  이안: "ian",
  "ye-on": "ye-on",
  yeon: "ye-on",
  예온: "ye-on",
};

const STOP_WORDS = new Set([
  "yang", "ada", "di", "ke", "dari", "dan", "atau", "buat", "untuk", "mau", "cari", "carikan",
  "nonton", "video", "episode", "ep", "eps", "dong", "nih", "ya", "deh", "sama", "bareng",
  "the", "with", "and", "for", "show", "watch", "me", "please", "sub", "subtitle", "menit", "mnt", "min", "mins", "dibawah", "under", "kurang",
]);

const SYNONYMS: Record<string, string[]> = {
  ngakak: ["chaos", "lucu", "funny", "comedy", "game", "laugh", "variety"],
  lucu: ["chaos", "ngakak", "funny", "comedy", "variety"],
  kocak: ["chaos", "ngakak", "funny", "comedy", "variety"],
  funny: ["chaos", "ngakak", "lucu", "comedy"],
  makan: ["mukbang", "food", "kuliner", "snack", "cafe", "bakery", "ramen", "eat", "table"],
  food: ["mukbang", "makan", "snack", "cafe", "table"],
  santai: ["chill", "vlog", "calm", "sleep", "travel"],
  tidur: ["sleep", "chill", "asmr", "calm"],
  indo: ["id", "indonesia", "jakarta", "bali"],
  indonesia: ["id", "indo", "jakarta", "bali", "scarlett"],
  ot8: ["all", "full"],
  yeon: ["ye-on"],
  ana: ["a-na"],
  bts: ["behind", "bh2nd", "recording", "practice"],
  baliklayar: ["behind", "bh2nd", "making"],
  dance: ["stage", "practice", "choreography", "performance", "choom"],
  panggung: ["stage", "mama", "mma", "live", "performance", "musicshow"],
  konser: ["concert", "festival", "fanmeeting", "showcase", "jakarta", "lalala"],
  liburan: ["vlog", "travel", "trip", "holiday", "bali", "kyoto", "jeju", "osaka", "guam"],
  podcast: ["heartspod", "radio", "talk"],
  fanchant: ["cheering", "guide"],
  horor: ["sumbakkokjil", "haunted", "zombie", "horror"],
  seram: ["sumbakkokjil", "haunted", "zombie", "horror"],
  wlive: ["weverse", "live"],
  knowingbros: ["men", "mission", "knowing"],
  nolto: ["amazing", "saturday"],
};

export const VIBE_CHIPS: { id: VibeTag | "sub-id"; label: string; emoji: string; query: string }[] = [
  { id: "chaos", label: "Chaos / Ngakak", emoji: "😂", query: "ngakak" },
  { id: "mukbang", label: "Mukbang / Makan", emoji: "🍜", query: "mukbang" },
  { id: "chill", label: "Chill / Vlog", emoji: "🌙", query: "vlog santai" },
  { id: "stage", label: "Stage / MV", emoji: "🎤", query: "studio choom stage" },
  { id: "behind", label: "Behind / BH2ND", emoji: "🎬", query: "bh2nd behind" },
  { id: "competitive", label: "Game / Variety", emoji: "🏆", query: "variety game" },
  { id: "sub-id", label: "Indonesia / Sub ID", emoji: "🇮🇩", query: "indonesia" },
];

export function normalizeText(str: string): string {
  return str
    .toLowerCase()
    .replace(/[-_]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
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

function parseDurationToSec(raw?: string): number {
  if (!raw) return 0;
  const s = raw.trim().toLowerCase();
  if (s.includes(":")) {
    const parts = s.split(":").map(Number);
    if (parts.length === 2 && !Number.isNaN(parts[0])) return parts[0] * 60 + (parts[1] || 0);
    if (parts.length === 3 && !Number.isNaN(parts[0])) {
      return parts[0] * 3600 + (parts[1] || 0) * 60 + (parts[2] || 0);
    }
  }
  const hm = s.match(/(?:(\d+)\s*h)?\s*(?:(\d+)\s*m)?\s*(?:(\d+)\s*s)?/);
  if (hm && (hm[1] || hm[2] || hm[3])) {
    return (Number(hm[1] || 0) * 3600) + (Number(hm[2] || 0) * 60) + Number(hm[3] || 0);
  }
  return 0;
}

function inferVibesAndTags(title: string, series: string, extraTags: string[] = []): {
  vibes: VibeTag[];
  tags: string[];
  era: string;
} {
  const hay = `${title} ${series} ${extraTags.join(" ")}`.toLowerCase();
  const vibes = new Set<VibeTag>();
  const tags = new Set<string>(extraTags.map((t) => t.toLowerCase()));

  if (/race|game|mafia|quiz|battle|survival|running|bowling|sumbakkokjil|amazing|mission|isac|마블|게임|배틀|퀴즈|초능력|대소동|좀비|공포|웃음|혼돈|대환장/.test(hay)) {
    vibes.add("chaos");
    vibes.add("competitive");
    tags.add("game");
    tags.add("ngakak");
  }
  if (/mukbang|food|eat|snack|cookie|cake|matcha|ramen|bakery|hot pot|egg tart|idol'?s table|디저트|먹방|라면|케이크|말차|간식|카페|맛집|음식/.test(hay)) {
    vibes.add("mukbang");
    tags.add("makan");
    tags.add("food");
  }
  if (/vlog|trip|holiday|bali|kyoto|jeju|osaka|guam|tokyo|hong kong|macau|paris|travel|weverse|heartspod|브이로그|여행|휴일|휴가|산책|야경/.test(hay)) {
    vibes.add("chill");
    vibes.add("heartwarming");
    tags.add("vlog");
    tags.add("liburan");
    tags.add("santai");
  }
  if (/asmr|slime|sleep|diary|ring|bff|family|heartspod|엄마|부모님|가족|추억|진대|숙면/.test(hay)) {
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
  if (/mv|dance|practice|performance|stage|choom|first take|on the spot|m2|music show|mama|mma|inkigayo|musiccore|m countdown|fancam|직캠|풀캠|무대|가요|showcase/.test(hay)) {
    vibes.add("stage");
    tags.add("stage");
    tags.add("dance");
  }
  if (/jakarta|bali|indonesia|enak|satu hari|nungguin|irene|afif|scarlett/.test(hay)) {
    tags.add("indonesia");
    tags.add("id");
  }
  if (/weverse/.test(hay)) tags.add("weverse");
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

function detectMembersInText(text: string): string[] {
  const lower = text.toLowerCase();
  const found = new Set<string>();
  for (const [alias, canonical] of Object.entries(MEMBER_ALIASES)) {
    if (alias.length <= 3) {
      if (new RegExp(`\\b${alias}\\b`, "i").test(lower)) found.add(canonical);
    } else if (lower.includes(alias)) {
      found.add(canonical);
    }
  }
  return Array.from(found);
}

function mapGroupToCategory(group: CarrdCollectionGroup, slug: string): SearchCategoryFilter {
  if (slug === "weverse-live") return "weverse";
  return group;
}

let cachedFullIndex: IndexedVideo[] | null = null;

export function buildSearchableIndex(): IndexedVideo[] {
  if (cachedFullIndex) return cachedFullIndex;

  const seen = new Set<string>();
  const list: IndexedVideo[] = [];

  // 1. Curated shelves (including all 17+ Indonesia Hub videos)
  for (const shelf of CURATED_HEARTFLIX_SHELVES) {
    for (const item of shelf.items) {
      if (!item.youtubeId || seen.has(item.youtubeId)) continue;
      seen.add(item.youtubeId);
      const title = getCuratedItemTitle(item, false);
      const titleId = getCuratedItemTitle(item, true);
      const meta = inferVibesAndTags(`${title} ${titleId}`, shelf.title.en, item.tags);
      const durationSec =
        parseDurationToSec(item.duration) || (item.durationMinutes ?? 0) * 60;
      const subs: ("EN" | "ID")[] = [];
      if (item.subtitles.includes("EN") || item.subtitles.includes("CC")) subs.push("EN");
      if (item.subtitles.includes("ID") || item.isIndonesiaCollab) subs.push("ID");
      const members = Array.from(
        new Set([...item.featuredMembers.map((m) => m.toLowerCase()), ...detectMembersInText(title)]),
      );
      list.push({
        id: item.youtubeId,
        youtubeId: item.youtubeId,
        title: titleId !== title ? `${titleId} — ${title}` : title,
        series: shelf.title.en,
        seriesSlug: shelf.id,
        href: `/watch/player/${item.youtubeId}`,
        category: item.isIndonesiaCollab || shelf.id === "indonesia-hub" ? "indonesia" : "variety",
        duration: item.duration || "0:00",
        durationSec,
        era: item.era || meta.era,
        subs,
        members,
        vibes: meta.vibes,
        tags: [...meta.tags, ...(item.isIndonesiaCollab ? ["indonesia", "id"] : [])],
        thumbnail: `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`,
        releaseDate: item.releaseDate,
      });
    }
  }

  // 2. All 7 core playlist episodes
  for (const ep of ALL_WATCH_EPISODES) {
    if (seen.has(ep.videoId)) continue;
    seen.add(ep.videoId);
    const meta = inferVibesAndTags(ep.title, ep.seriesTitle, ep.collection ? [ep.collection] : []);
    const isId =
      /jakarta|bali|indonesia|enak|satu hari|nungguin/i.test(ep.title) ||
      ep.seriesSlug === "solo-unit-vlogs";
    const members = Array.from(
      new Set([...(ep.members ?? []).map((m) => m.toLowerCase()), ...detectMembersInText(ep.title)]),
    );
    list.push({
      id: ep.videoId,
      youtubeId: ep.videoId,
      title: ep.title,
      series: ep.seriesTitle,
      seriesSlug: ep.seriesSlug,
      href: `/watch/player/${ep.videoId}`,
      category:
        ep.seriesSlug === "stages-specials"
          ? "performances"
          : isId && /jakarta|bali|indonesia/i.test(ep.title)
            ? "indonesia"
            : "originals",
      episodeNumber: ep.episodeNumber !== undefined ? String(ep.episodeNumber) : undefined,
      duration: ep.duration,
      durationSec: ep.durationSeconds,
      era: meta.era,
      subs: isId ? ["EN", "ID"] : ["EN"],
      members,
      vibes: meta.vibes,
      tags: meta.tags,
      thumbnail: ep.thumbnailFallback,
      releaseDate: ep.publishedAt?.slice(0, 10),
    });
  }

  // 3. All 45 expanded Carrd collections (742 episodes: YouTube, Archive.org, Spotify, Mnet Plus!)
  for (const col of CARRD_EXTRA_SERIES) {
    const colCat = mapGroupToCategory(col.group, col.slug);
    for (const ep of col.episodes) {
      const uniqueKey = ep.youtubeId || `${col.slug}::${ep.number}`;
      if (seen.has(uniqueKey)) continue;
      seen.add(uniqueKey);

      const meta = inferVibesAndTags(ep.title, col.title, [
        col.group,
        col.genres,
        ...(ep.category ? [ep.category] : []),
      ]);
      const castMembers = detectMembersInText(col.cast);
      const members = Array.from(
        new Set([
          ...detectMembersInText(ep.title),
          ...(castMembers.length <= 3 ? castMembers : []),
        ]),
      );
      const hasIndo = /indo|multi/i.test(col.language) || /jakarta|bali|indonesia/i.test(ep.title);
      const href = ep.youtubeId
        ? `/watch/player/${ep.youtubeId}`
        : ep.externalUrl && !ep.archiveEmbedUrl && !ep.archiveMp4Url && !ep.spotifyEpisodeId
          ? ep.externalUrl
          : `/watch/collection/${col.slug}`;
      const external = href.startsWith("http");

      list.push({
        id: uniqueKey,
        youtubeId: ep.youtubeId,
        title: ep.title,
        series: col.title,
        seriesSlug: col.slug,
        href,
        external,
        category: colCat,
        episodeNumber: ep.number,
        duration: ep.duration || "0:00",
        durationSec: parseDurationToSec(ep.duration),
        era: meta.era,
        subs: hasIndo ? ["EN", "ID"] : ["EN"],
        members,
        vibes: meta.vibes,
        tags: [...meta.tags, col.slug.replace(/-/g, " ")],
        thumbnail:
          ep.thumbnail ||
          (ep.youtubeId ? `https://i.ytimg.com/vi/${ep.youtubeId}/hqdefault.jpg` : col.poster),
      });
    }
  }

  cachedFullIndex = list;
  return list;
}

export function buildSearchableCollections(coreSeries: WatchSeries[]): SearchableCollection[] {
  const coreCols: SearchableCollection[] = coreSeries.map((s) => ({
    id: `series-${s.slug}`,
    title: s.title,
    subtitle: `${s.episodes.length} episodes · ${s.category}`,
    poster: SERIES_POSTER_MAP[s.slug] ?? `https://i.ytimg.com/vi/${s.heroVideoId}/hqdefault.jpg`,
    href: `/watch/series/${s.slug}`,
    episodeCount: s.episodes.length,
    category: s.slug === "stages-specials" ? "performances" : "originals",
    badge: s.category,
    searchHaystack: normalizeText(
      `${s.title} ${s.nativeTitle ?? ""} ${s.category} ${s.genres.join(" ")} ${s.tagline}`,
    ),
  }));

  const extraCols: SearchableCollection[] = CARRD_EXTRA_SERIES.map((c) => ({
    id: `col-${c.slug}`,
    title: c.title,
    subtitle: `${c.episodes.length} EP · ${CARRD_GROUP_LABELS[c.group].en}`,
    poster: c.poster,
    href: `/watch/collection/${c.slug}`,
    episodeCount: c.episodes.length,
    category: mapGroupToCategory(c.group, c.slug),
    badge: CARRD_GROUP_LABELS[c.group].en,
    searchHaystack: normalizeText(
      `${c.title} ${c.slug.replace(/-/g, " ")} ${c.group} ${c.genres} ${c.description}`,
    ),
  }));

  return [...coreCols, ...extraCols];
}

export function parseSearchIntent(rawQuery: string): ParsedSearchIntent {
  const q = rawQuery.trim();
  const lower = q.toLowerCase();
  const badges: string[] = [];

  // Members
  const members = detectMembersInText(lower);
  for (const m of members) badges.push(m.toUpperCase());

  // Episode number ("ep 1", "ep.12", "episode 4", "#3")
  const epMatch = lower.match(/(?:\bep\.?\s*|\bepisode\s*|#)(\d{1,3})\b/);
  const episodeNum = epMatch ? epMatch[1] : null;
  if (episodeNum) badges.push(`EP.${episodeNum}`);

  // Duration constraints ("< 15 menit", "dibawah 10 mnt", "under 20 min", "singkat")
  let maxDurationSec: number | null = null;
  const durMatch = lower.match(/(?:<|dibawah|di bawah|under|kurang dari)\s*(\d{1,2})\s*(?:menit|mnt|min|m)?/);
  if (durMatch) {
    maxDurationSec = Number(durMatch[1]) * 60;
    badges.push(`< ${durMatch[1]}m`);
  } else if (/\b(singkat|pendek|short clip)\b/.test(lower)) {
    maxDurationSec = 15 * 60;
    badges.push("< 15m");
  }

  // Sub ID / Indonesia
  const wantsSubId = /\b(sub\s*id|sub\s*indo|subtitle\s*indo|bahasa\s*indonesia)\b/.test(lower);
  if (wantsSubId) badges.push("Sub ID");
  const wantsIndonesia = /\b(indonesia|indo|jakarta|bali|scarlett|lalala|irene|afif)\b/.test(lower);
  if (wantsIndonesia && !wantsSubId) badges.push("Indonesia");

  // Shorts intent
  const wantsShorts = /\b(shorts?|klip pendek|tiktok|reels)\b/.test(lower);
  if (wantsShorts) badges.push("Shorts");

  // Category intent
  let detectedCategory: SearchCategoryFilter | null = null;
  if (/\b(weverse|wlive)\b/.test(lower)) {
    detectedCategory = "weverse";
    badges.push("Weverse Live");
  } else if (/\b(music\s*show|inkigayo|music\s*core|m\s*countdown|music\s*bank)\b/.test(lower)) {
    detectedCategory = "music-shows";
    badges.push("Music Show");
  } else if (/\b(studio\s*choom|dance\s*practice|first\s*take|on\s*the\s*spot|m2|award|festival|performance|panggung)\b/.test(lower)) {
    detectedCategory = "performances";
    badges.push("Performances");
  } else if (/\b(variety|amazing\s*saturday|knowing\s*bros|men\s*on\s*a\s*mission|idol'?s?\s*table|sumbakkokjil|isac|interview|radio)\b/.test(lower)) {
    detectedCategory = "variety";
    badges.push("Variety");
  } else if (wantsIndonesia) {
    detectedCategory = "indonesia";
  }

  // Era intent
  let detectedEra: string | null = null;
  if (/iconic\s*heart/.test(lower)) detectedEra = "ICONIC HEART";
  else if (/lemon\s*tang/.test(lower)) detectedEra = "Lemon Tang";
  else if (/\brude!?\b/.test(lower)) detectedEra = "RUDE!";
  else if (/\bfocus\b/.test(lower)) detectedEra = "FOCUS";
  else if (/\bstyle\b/.test(lower)) detectedEra = "STYLE";
  else if (/the\s*chase/.test(lower)) detectedEra = "The Chase";
  if (detectedEra) badges.push(detectedEra);

  // Remaining meaningful tokens after stripping noise words & pure constraint phrases
  const stripped = lower
    .replace(/(?:<|dibawah|di bawah|under|kurang dari)\s*\d{1,2}\s*(?:menit|mnt|min|m)?/g, " ")
    .replace(/\b(?:sub\s*id|sub\s*indo|subtitle\s*indo)\b/g, " ")
    .replace(/(?:\bep\.?\s*|\bepisode\s*|#)\d{1,3}\b/g, " ");
  const cleanTokens = normalizeText(stripped)
    .split(" ")
    .filter((tok) => tok.length > 0 && !STOP_WORDS.has(tok));

  return {
    rawQuery: q,
    cleanTokens,
    members,
    episodeNum,
    maxDurationSec,
    wantsSubId,
    wantsIndonesia,
    wantsShorts,
    detectedCategory,
    detectedEra,
    detectedBadges: Array.from(new Set(badges)),
  };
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

function tokenMatchStrength(haystack: string, words: string[], candidates: string[]): number {
  for (let idx = 0; idx < candidates.length; idx++) {
    const cand = candidates[idx];
    if (!cand) continue;
    if (words.includes(cand)) return idx === 0 ? 18 : 12;
    if (haystack.includes(cand)) return idx === 0 ? 14 : 9;
    if (cand.length >= 4) {
      for (const w of words) {
        if (w.length >= 4 && editDistanceAtMostOne(cand, w)) return idx === 0 ? 8 : 5;
      }
    }
  }
  return 0;
}

export interface ExactSearchOptions {
  query: string;
  coreSeries: WatchSeries[];
  shortsList?: WatchShort[];
  categoryFilter?: SearchCategoryFilter;
  memberFilter?: string;
  under15Min?: boolean;
  subIdOnly?: boolean;
  includeShorts?: boolean;
}

export function searchHeartflixExact(opts: ExactSearchOptions): {
  intent: ParsedSearchIntent;
  collections: SearchableCollection[];
  videos: IndexedVideo[];
  shorts: WatchShort[];
} {
  const intent = parseSearchIntent(opts.query);
  const allVideos = buildSearchableIndex();
  const allCols = buildSearchableCollections(opts.coreSeries);

  const activeCategory: SearchCategoryFilter =
    opts.categoryFilter && opts.categoryFilter !== "all"
      ? opts.categoryFilter
      : "all";
  const activeMembers = Array.from(
    new Set([
      ...(opts.memberFilter && opts.memberFilter !== "all" ? [opts.memberFilter.toLowerCase()] : []),
      ...intent.members,
    ]),
  );
  const maxDur = opts.under15Min ? 900 : intent.maxDurationSec;
  const requireSubId = Boolean(opts.subIdOnly || intent.wantsSubId);
  const hasFilters =
    Boolean(opts.query.trim()) ||
    activeCategory !== "all" ||
    activeMembers.length > 0 ||
    Boolean(maxDur) ||
    requireSubId;

  if (!hasFilters) {
    return { intent, collections: [], videos: [], shorts: [] };
  }

  const normalizedPhrase = normalizeText(opts.query);
  const tokenGroups = intent.cleanTokens.map((tok) => {
    const extra = SYNONYMS[tok] ?? [];
    return Array.from(new Set([tok, ...extra.map(normalizeText)]));
  });

  // 1. Score & match collections (52 total!) with strict token matching
  const matchedCols = allCols
    .filter((c) => activeCategory === "all" || c.category === activeCategory)
    .map((c) => {
      let score = 0;
      const normTitle = normalizeText(c.title);
      const exactPhraseHit = Boolean(normalizedPhrase && normTitle.includes(normalizedPhrase));
      if (normalizedPhrase && normTitle === normalizedPhrase) score += 140;
      else if (exactPhraseHit) score += 80;
      else if (normalizedPhrase && c.searchHaystack.includes(normalizedPhrase)) score += 45;

      const words = c.searchHaystack.split(" ").filter(Boolean);
      let matchedTokens = 0;
      for (const group of tokenGroups) {
        const s = tokenMatchStrength(c.searchHaystack, words, group);
        if (s > 0) {
          matchedTokens++;
          score += s;
        }
      }

      if (tokenGroups.length > 0) {
        const minRequired =
          tokenGroups.length <= 2 ? tokenGroups.length : Math.ceil(tokenGroups.length * 0.75);
        if (matchedTokens < minRequired && !exactPhraseHit) {
          return { c, score: 0 };
        }
        if (matchedTokens === tokenGroups.length) score += 35;
      } else if (activeCategory !== "all") {
        score += 10;
      } else {
        // Pure filter (e.g. member-only or sub-ID-only) without query text: prioritize videos over generic OT8 collections
        return { c, score: 0 };
      }

      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.c);

  // 2. Score & match videos (all 742+ episodes + curated + Indonesia Hub!)
  const matchedVideos = allVideos
    .filter((v) => {
      if (activeCategory !== "all" && v.category !== activeCategory) return false;
      if (requireSubId && !v.subs.includes("ID")) return false;
      if (maxDur && v.durationSec > 0 && v.durationSec > maxDur) return false;
      if (activeMembers.length > 0) {
        const hayM = normalizeText(`${v.title} ${v.members.join(" ")}`);
        const hasAll = activeMembers.every(
          (m) => v.members.includes(m) || hayM.includes(normalizeText(m)),
        );
        if (!hasAll) return false;
      }
      return true;
    })
    .map((v) => {
      let score = 0;
      const normTitle = normalizeText(v.title);
      const hay = normalizeText(
        `${v.title} ${v.series} ${v.episodeNumber ? `ep${v.episodeNumber}` : ""} ${v.members.join(" ")} ${v.vibes.join(" ")} ${v.tags.join(" ")} ${v.era} ${v.subs.join(" ")}`,
      );
      const words = hay.split(" ").filter(Boolean);

      if (normalizedPhrase && normTitle === normalizedPhrase) score += 120;
      else if (normalizedPhrase && normTitle.includes(normalizedPhrase)) score += 65;
      else if (normalizedPhrase && hay.includes(normalizedPhrase)) score += 35;

      if (intent.episodeNum) {
        const epMatchTitle = new RegExp(`(?:ep\\.?\\s*|episode\\s*|#)${intent.episodeNum}\\b`, "i").test(v.title);
        if (v.episodeNumber === intent.episodeNum || epMatchTitle) {
          score += 45;
        } else {
          // Strongly penalize wrong episode number when user explicitly typed EP.X
          return { v, score: 0 };
        }
      }

      if (intent.detectedEra && v.era.toLowerCase() === intent.detectedEra.toLowerCase()) {
        score += 22;
      }
      if (intent.detectedCategory && v.category === intent.detectedCategory) {
        score += 18;
      }

      let matchedTokens = 0;
      for (const group of tokenGroups) {
        const s = tokenMatchStrength(hay, words, group);
        if (s > 0) {
          matchedTokens++;
          score += s;
        }
      }

      if (tokenGroups.length > 0) {
        // Strict precision: require ALL tokens to match (or >= 75% for long 4+ word queries)
        const minRequired = tokenGroups.length <= 2 ? tokenGroups.length : Math.ceil(tokenGroups.length * 0.75);
        if (matchedTokens < minRequired && score < 60) {
          return { v, score: 0 };
        }
        if (matchedTokens === tokenGroups.length) score += 28;
      } else {
        score += 10;
      }

      return { v, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.v);

  // 3. Optional Shorts search (all 1,200+ live Shorts!)
  const shouldSearchShorts = Boolean(opts.includeShorts || intent.wantsShorts);
  const matchedShorts =
    shouldSearchShorts && opts.shortsList && opts.shortsList.length > 0
      ? opts.shortsList
          .filter((sh) => {
            const hay = normalizeText(`${sh.title} ${sh.members.join(" ")}`);
            const words = hay.split(" ").filter(Boolean);
            if (activeMembers.length > 0) {
              const hasAll = activeMembers.every(
                (m) => sh.members.map((x) => x.toLowerCase()).includes(m) || hay.includes(normalizeText(m)),
              );
              if (!hasAll) return false;
            }
            if (tokenGroups.length === 0) return true;
            return tokenGroups.every((g) => tokenMatchStrength(hay, words, g) > 0);
          })
          .slice(0, 36)
      : [];

  return {
    intent,
    collections: matchedCols.slice(0, 18),
    videos: matchedVideos.slice(0, 60),
    shorts: matchedShorts,
  };
}

/** Backwards-compatible helper */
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
    return tokenGroups.every((group) => tokenMatchStrength(hay, words, group) > 0);
  });

  const matchedEpisodes = episodesList.filter((ep) => {
    const idx = indexMap.get(ep.videoId);
    const hay = normalizeText(
      `${ep.title} ${ep.seriesTitle} ${ep.collection ?? ""} ${(ep.members ?? []).join(" ")} ${
        idx ? `${idx.vibes.join(" ")} ${idx.tags.join(" ")} ${idx.subs.join(" ")} ${idx.era}` : ""
      }`,
    );
    const words = hay.split(" ").filter(Boolean);
    return tokenGroups.every((group) => tokenMatchStrength(hay, words, group) > 0);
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
  const catalog = buildSearchableIndex().filter((v) => Boolean(v.youtubeId));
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
        if (tokenMatchStrength(hay, words, group) > 0) score += 4;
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
    id: item.youtubeId || item.id,
    reason: `Cocok buat mood "${item.vibes.slice(0, 2).join(" · ")}" (${item.duration !== "0:00" ? item.duration : item.era}).`,
  }));

  return {
    intro: "Ini rekomendasi pilihan cepat dari katalog Heartflix buat kamu:",
    picks: top,
  };
}
