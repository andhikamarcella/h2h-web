import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { WATCH_SERIES } from "./catalog";
import { CARRD_EXTRA_SERIES } from "./carrd-collections";
import {
  computeRatingSummary,
  emptyEmojiReactionCounts,
  emptyRatingCounts,
  sumRatingCounts,
  type EmojiReactionCounts,
  type EmojiReactionKind,
  type RatingCounts,
  type RatingsDbDriver,
  type RatingSummary,
  type RatingValue,
} from "./ratings-types";

interface PersistedRatingsDb {
  updatedAt: number;
  items: Record<string, RatingCounts>;
  /** Map of voterId -> { [targetKey]: RatingValue } */
  voters: Record<string, Record<string, RatingValue>>;
  /** Global ❤️ / 😂 / 🔥 emoji reactions per videoId */
  reactions: Record<string, EmojiReactionCounts>;
  /** Map of voterId -> { [videoId]: EmojiReactionKind[] } */
  reactionVoters: Record<string, Record<string, EmojiReactionKind[]>>;
  /** Global Shorts heart-like counts per videoId */
  shortLikes: Record<string, number>;
  /** Map of voterId -> videoId[] */
  shortLikeVoters: Record<string, string[]>;
}

const VALID_TARGET_KEY = /^(video|series|collection):[a-zA-Z0-9_-]{1,96}$/;
const VALID_VIDEO_ID = /^[a-zA-Z0-9_-]{3,96}$/;
const VALID_VOTER_ID = /^[a-zA-Z0-9_-]{8,64}$/;
const VALID_REACTION_KINDS = new Set<EmojiReactionKind>(["heart", "laugh", "fire"]);
const REDIS_DB_KEY = "heartflix:ratings:db:v1";
const GIST_FILENAME = "heartflix-ratings-db.json";

let memoryCache: { db: PersistedRatingsDb; loadedAt: number } | null = null;
const CACHE_TTL_MS = 2500;

function emptyDb(): PersistedRatingsDb {
  return {
    updatedAt: Date.now(),
    items: {},
    voters: {},
    reactions: {},
    reactionVoters: {},
    shortLikes: {},
    shortLikeVoters: {},
  };
}

function sanitizeDb(raw: unknown): PersistedRatingsDb {
  if (!raw || typeof raw !== "object") return emptyDb();
  const obj = raw as Partial<PersistedRatingsDb>;
  const items: Record<string, RatingCounts> = {};
  if (obj.items && typeof obj.items === "object") {
    for (const [k, v] of Object.entries(obj.items)) {
      if (!VALID_TARGET_KEY.test(k) || !v || typeof v !== "object") continue;
      const counts: RatingCounts = {
        dislike: Math.max(0, Math.floor(Number((v as RatingCounts).dislike) || 0)),
        like: Math.max(0, Math.floor(Number((v as RatingCounts).like) || 0)),
        love: Math.max(0, Math.floor(Number((v as RatingCounts).love) || 0)),
      };
      if (counts.dislike + counts.like + counts.love > 0) {
        items[k] = counts;
      }
    }
  }
  const voters: Record<string, Record<string, RatingValue>> = {};
  if (obj.voters && typeof obj.voters === "object") {
    for (const [vid, map] of Object.entries(obj.voters)) {
      if (!VALID_VOTER_ID.test(vid) || !map || typeof map !== "object") continue;
      const cleanMap: Record<string, RatingValue> = {};
      for (const [tk, rv] of Object.entries(map)) {
        if (
          VALID_TARGET_KEY.test(tk) &&
          (rv === "dislike" || rv === "like" || rv === "love")
        ) {
          cleanMap[tk] = rv;
        }
      }
      if (Object.keys(cleanMap).length > 0) {
        voters[vid] = cleanMap;
      }
    }
  }
  const reactions: Record<string, EmojiReactionCounts> = {};
  if (obj.reactions && typeof obj.reactions === "object") {
    for (const [vid, v] of Object.entries(obj.reactions)) {
      if (!VALID_VIDEO_ID.test(vid) || !v || typeof v !== "object") continue;
      const c: EmojiReactionCounts = {
        heart: Math.max(0, Math.floor(Number((v as EmojiReactionCounts).heart) || 0)),
        laugh: Math.max(0, Math.floor(Number((v as EmojiReactionCounts).laugh) || 0)),
        fire: Math.max(0, Math.floor(Number((v as EmojiReactionCounts).fire) || 0)),
      };
      if (c.heart + c.laugh + c.fire > 0) reactions[vid] = c;
    }
  }

  const reactionVoters: Record<string, Record<string, EmojiReactionKind[]>> = {};
  if (obj.reactionVoters && typeof obj.reactionVoters === "object") {
    for (const [voter, map] of Object.entries(obj.reactionVoters)) {
      if (!VALID_VOTER_ID.test(voter) || !map || typeof map !== "object") continue;
      const clean: Record<string, EmojiReactionKind[]> = {};
      for (const [vid, list] of Object.entries(map)) {
        if (!VALID_VIDEO_ID.test(vid) || !Array.isArray(list)) continue;
        const kinds = Array.from(
          new Set(list.filter((k): k is EmojiReactionKind => VALID_REACTION_KINDS.has(k as EmojiReactionKind))),
        );
        if (kinds.length > 0) clean[vid] = kinds;
      }
      if (Object.keys(clean).length > 0) reactionVoters[voter] = clean;
    }
  }

  const shortLikes: Record<string, number> = {};
  if (obj.shortLikes && typeof obj.shortLikes === "object") {
    for (const [vid, n] of Object.entries(obj.shortLikes)) {
      const count = Math.max(0, Math.floor(Number(n) || 0));
      if (VALID_VIDEO_ID.test(vid) && count > 0) shortLikes[vid] = count;
    }
  }

  const shortLikeVoters: Record<string, string[]> = {};
  if (obj.shortLikeVoters && typeof obj.shortLikeVoters === "object") {
    for (const [voter, list] of Object.entries(obj.shortLikeVoters)) {
      if (!VALID_VOTER_ID.test(voter) || !Array.isArray(list)) continue;
      const cleanIds = Array.from(
        new Set(list.filter((id): id is string => typeof id === "string" && VALID_VIDEO_ID.test(id))),
      );
      if (cleanIds.length > 0) shortLikeVoters[voter] = cleanIds;
    }
  }

  return {
    updatedAt: Number(obj.updatedAt) || Date.now(),
    items,
    voters,
    reactions,
    reactionVoters,
    shortLikes,
    shortLikeVoters,
  };
}

export function detectRatingsDbDriver(): RatingsDbDriver {
  if (
    (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) ||
    (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN)
  ) {
    return "upstash";
  }
  if (process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY)) {
    return "supabase";
  }
  if (process.env.HEARTFLIX_DB_GIST_ID && process.env.HEARTFLIX_DB_GITHUB_TOKEN) {
    return "gist";
  }
  return "server-file";
}

function getLocalDbFilePath(): string {
  const preferred = path.join(process.cwd(), "data", "heartflix-ratings.json");
  try {
    const dir = path.dirname(preferred);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.accessSync(dir, fs.constants.W_OK);
    return preferred;
  } catch {
    return path.join(os.tmpdir(), "heartflix-ratings.json");
  }
}

async function readUpstashDb(): Promise<PersistedRatingsDb> {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN!;
  const res = await fetch(`${url.replace(/\/$/, "")}/get/${encodeURIComponent(REDIS_DB_KEY)}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash GET failed: ${res.status}`);
  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return emptyDb();
  return sanitizeDb(JSON.parse(data.result));
}

async function writeUpstashDb(db: PersistedRatingsDb): Promise<void> {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN!;
  const res = await fetch(`${url.replace(/\/$/, "")}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["SET", REDIS_DB_KEY, JSON.stringify(db)]),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Upstash SET failed: ${res.status}`);
}

async function readSupabaseDb(): Promise<PersistedRatingsDb> {
  const baseUrl = process.env.SUPABASE_URL!.replace(/\/$/, "");
  const apiKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY!;
  const res = await fetch(
    `${baseUrl}/rest/v1/heartflix_kv?key=eq.${encodeURIComponent(REDIS_DB_KEY)}&select=value`,
    {
      headers: {
        apikey: apiKey,
        Authorization: `Bearer ${apiKey}`,
      },
      cache: "no-store",
    },
  );
  if (!res.ok) throw new Error(`Supabase GET failed: ${res.status}`);
  const rows = (await res.json()) as { value?: unknown }[];
  if (!Array.isArray(rows) || rows.length === 0 || !rows[0]?.value) return emptyDb();
  return sanitizeDb(rows[0].value);
}

async function writeSupabaseDb(db: PersistedRatingsDb): Promise<void> {
  const baseUrl = process.env.SUPABASE_URL!.replace(/\/$/, "");
  const apiKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY!;
  const res = await fetch(`${baseUrl}/rest/v1/heartflix_kv`, {
    method: "POST",
    headers: {
      apikey: apiKey,
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      Prefer: "resolution=merge-duplicates",
    },
    body: JSON.stringify({ key: REDIS_DB_KEY, value: db, updated_at: new Date().toISOString() }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase UPSERT failed: ${res.status}`);
}

async function readGistDb(): Promise<PersistedRatingsDb> {
  const gistId = process.env.HEARTFLIX_DB_GIST_ID!;
  const token = process.env.HEARTFLIX_DB_GITHUB_TOKEN!;
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "Heartflix-Global-DB/1.0",
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Gist GET failed: ${res.status}`);
  const data = (await res.json()) as { files?: Record<string, { content?: string }> };
  const rawContent = data.files?.[GIST_FILENAME]?.content;
  if (!rawContent) return emptyDb();
  return sanitizeDb(JSON.parse(rawContent));
}

async function writeGistDb(db: PersistedRatingsDb): Promise<void> {
  const gistId = process.env.HEARTFLIX_DB_GIST_ID!;
  const token = process.env.HEARTFLIX_DB_GITHUB_TOKEN!;
  const res = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "Heartflix-Global-DB/1.0",
    },
    body: JSON.stringify({
      files: {
        [GIST_FILENAME]: {
          content: JSON.stringify(db),
        },
      },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Gist PATCH failed: ${res.status}`);
}

function readServerFileDb(): PersistedRatingsDb {
  try {
    const filePath = getLocalDbFilePath();
    if (!fs.existsSync(filePath)) return emptyDb();
    const raw = fs.readFileSync(filePath, "utf8");
    return sanitizeDb(JSON.parse(raw));
  } catch {
    return memoryCache?.db ?? emptyDb();
  }
}

function writeServerFileDb(db: PersistedRatingsDb): void {
  try {
    const filePath = getLocalDbFilePath();
    fs.writeFileSync(filePath, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Keep in-memory cache even if host filesystem is temporarily read-only
  }
}

async function loadRatingsDb(forceFresh = false): Promise<{
  db: PersistedRatingsDb;
  driver: RatingsDbDriver;
}> {
  const driver = detectRatingsDbDriver();
  if (!forceFresh && memoryCache && Date.now() - memoryCache.loadedAt < CACHE_TTL_MS) {
    return { db: memoryCache.db, driver };
  }

  let db: PersistedRatingsDb;
  try {
    if (driver === "upstash") db = await readUpstashDb();
    else if (driver === "supabase") db = await readSupabaseDb();
    else if (driver === "gist") db = await readGistDb();
    else db = readServerFileDb();
  } catch {
    db = memoryCache?.db ?? readServerFileDb();
  }

  memoryCache = { db, loadedAt: Date.now() };
  return { db, driver };
}

async function saveRatingsDb(db: PersistedRatingsDb, driver: RatingsDbDriver): Promise<void> {
  db.updatedAt = Date.now();
  memoryCache = { db, loadedAt: Date.now() };

  try {
    if (driver === "upstash") await writeUpstashDb(db);
    else if (driver === "supabase") await writeSupabaseDb(db);
    else if (driver === "gist") await writeGistDb(db);
    else writeServerFileDb(db);
  } catch {
    writeServerFileDb(db);
  }
}

export function computeAllSeriesAggregates(
  items: Record<string, RatingCounts>,
): Record<string, RatingSummary> {
  const aggregates: Record<string, RatingSummary> = {};

  for (const series of WATCH_SERIES) {
    const key = `series:${series.slug}`;
    const combined = sumRatingCounts([
      items[key],
      ...series.episodes.map((ep) => items[`video:${ep.videoId}`]),
    ]);
    if (combined.dislike + combined.like + combined.love > 0) {
      aggregates[key] = computeRatingSummary(combined);
    }
  }

  for (const col of CARRD_EXTRA_SERIES) {
    const key = `collection:${col.slug}`;
    const combined = sumRatingCounts([
      items[key],
      ...col.episodes.map((ep) =>
        items[`video:${ep.youtubeId || `${col.slug}-${ep.number}`}`],
      ),
    ]);
    if (combined.dislike + combined.like + combined.love > 0) {
      aggregates[key] = computeRatingSummary(combined);
    }
  }

  return aggregates;
}

export function validateRatingTargetKey(targetKey: unknown): targetKey is string {
  return typeof targetKey === "string" && VALID_TARGET_KEY.test(targetKey);
}

export function validateVoterId(voterId: unknown): voterId is string {
  return typeof voterId === "string" && VALID_VOTER_ID.test(voterId);
}

export function validateRatingValue(val: unknown): val is RatingValue {
  return val === "none" || val === "dislike" || val === "like" || val === "love";
}

export function validateVideoId(videoId: unknown): videoId is string {
  return typeof videoId === "string" && VALID_VIDEO_ID.test(videoId);
}

export function validateReactionKind(kind: unknown): kind is EmojiReactionKind {
  return typeof kind === "string" && VALID_REACTION_KINDS.has(kind as EmojiReactionKind);
}

export async function getReactionsSnapshot(voterId?: string | null) {
  const { db, driver } = await loadRatingsDb();
  const validVoter = Boolean(voterId && VALID_VOTER_ID.test(voterId));
  return {
    driver,
    updatedAt: db.updatedAt,
    reactions: db.reactions,
    myReactions: validVoter ? { ...(db.reactionVoters[voterId!] ?? {}) } : {},
    shortLikes: db.shortLikes,
    myShortLikes: validVoter ? [...(db.shortLikeVoters[voterId!] ?? [])] : [],
  };
}

export async function toggleGlobalReaction(
  videoId: string,
  kind: EmojiReactionKind,
  voterId: string,
) {
  const { db, driver } = await loadRatingsDb(true);
  const voterMap = db.reactionVoters[voterId] ?? {};
  const existing = new Set<EmojiReactionKind>(voterMap[videoId] ?? []);
  const counts: EmojiReactionCounts = db.reactions[videoId]
    ? { ...db.reactions[videoId] }
    : emptyEmojiReactionCounts();

  let active = false;
  if (existing.has(kind)) {
    existing.delete(kind);
    counts[kind] = Math.max(0, counts[kind] - 1);
    active = false;
  } else {
    existing.add(kind);
    counts[kind] = counts[kind] + 1;
    active = true;
  }

  if (counts.heart + counts.laugh + counts.fire > 0) {
    db.reactions[videoId] = counts;
  } else {
    delete db.reactions[videoId];
  }

  const nextKinds = Array.from(existing);
  if (nextKinds.length > 0) {
    voterMap[videoId] = nextKinds;
  } else {
    delete voterMap[videoId];
  }

  if (Object.keys(voterMap).length > 0) {
    db.reactionVoters[voterId] = voterMap;
  } else {
    delete db.reactionVoters[voterId];
  }

  await saveRatingsDb(db, driver);

  return {
    driver,
    updatedAt: db.updatedAt,
    videoId,
    kind,
    active,
    counts: db.reactions[videoId] ?? emptyEmojiReactionCounts(),
    activeKinds: nextKinds,
  };
}

export async function toggleGlobalShortLike(videoId: string, voterId: string) {
  const { db, driver } = await loadRatingsDb(true);
  const voterSet = new Set<string>(db.shortLikeVoters[voterId] ?? []);
  let currentLikes = db.shortLikes[videoId] ?? 0;
  let liked = false;

  if (voterSet.has(videoId)) {
    voterSet.delete(videoId);
    currentLikes = Math.max(0, currentLikes - 1);
    liked = false;
  } else {
    voterSet.add(videoId);
    currentLikes += 1;
    liked = true;
  }

  if (currentLikes > 0) db.shortLikes[videoId] = currentLikes;
  else delete db.shortLikes[videoId];

  const nextList = Array.from(voterSet);
  if (nextList.length > 0) db.shortLikeVoters[voterId] = nextList;
  else delete db.shortLikeVoters[voterId];

  await saveRatingsDb(db, driver);

  return {
    driver,
    updatedAt: db.updatedAt,
    videoId,
    liked,
    likes: db.shortLikes[videoId] ?? 0,
  };
}

export async function getRatingsSnapshot(voterId?: string | null) {
  const { db, driver } = await loadRatingsDb();
  const myVotes =
    voterId && VALID_VOTER_ID.test(voterId) ? { ...(db.voters[voterId] ?? {}) } : {};

  return {
    driver,
    updatedAt: db.updatedAt,
    items: db.items,
    seriesAggregates: computeAllSeriesAggregates(db.items),
    myVotes,
  };
}

export async function recordGlobalRating(
  targetKey: string,
  rating: RatingValue,
  voterId: string,
) {
  const { db, driver } = await loadRatingsDb(true);
  const voterMap = db.voters[voterId] ?? {};
  const previousVote: RatingValue = voterMap[targetKey] ?? "none";

  const current: RatingCounts = db.items[targetKey]
    ? { ...db.items[targetKey] }
    : emptyRatingCounts();

  if (previousVote !== rating) {
    if (previousVote !== "none") {
      current[previousVote] = Math.max(0, current[previousVote] - 1);
    }
    if (rating !== "none") {
      current[rating] = current[rating] + 1;
      voterMap[targetKey] = rating;
    } else {
      delete voterMap[targetKey];
    }

    if (current.dislike + current.like + current.love > 0) {
      db.items[targetKey] = current;
    } else {
      delete db.items[targetKey];
    }

    if (Object.keys(voterMap).length > 0) {
      db.voters[voterId] = voterMap;
    } else {
      delete db.voters[voterId];
    }

    await saveRatingsDb(db, driver);
  }

  const seriesAggregates = computeAllSeriesAggregates(db.items);

  return {
    driver,
    updatedAt: db.updatedAt,
    targetKey,
    counts: db.items[targetKey] ?? emptyRatingCounts(),
    summary: computeRatingSummary(db.items[targetKey]),
    myVote: rating,
    seriesAggregates,
  };
}
