export type RatingValue = "none" | "dislike" | "like" | "love";

export type EmojiReactionKind = "heart" | "laugh" | "fire";

export interface EmojiReactionCounts {
  heart: number;
  laugh: number;
  fire: number;
}

export interface ReactionsSnapshotResponse {
  driver: RatingsDbDriver;
  updatedAt: number;
  reactions: Record<string, EmojiReactionCounts>;
  myReactions: Record<string, EmojiReactionKind[]>;
  shortLikes: Record<string, number>;
  myShortLikes: string[];
}

export function emptyEmojiReactionCounts(): EmojiReactionCounts {
  return { heart: 0, laugh: 0, fire: 0 };
}

export interface RatingCounts {
  dislike: number;
  like: number;
  love: number;
}

export interface RatingSummary extends RatingCounts {
  total: number;
  /** Netflix-style Match % (0-100), or null when no votes yet */
  matchPercent: number | null;
  /** 1.0 - 5.0 average score, or null when no votes yet */
  score5: number | null;
}

export type RatingsDbDriver = "upstash" | "supabase" | "gist" | "server-file";

export interface RatingsSnapshotResponse {
  driver: RatingsDbDriver;
  updatedAt: number;
  items: Record<string, RatingCounts>;
  seriesAggregates: Record<string, RatingSummary>;
  myVotes: Record<string, RatingValue>;
}

export function emptyRatingCounts(): RatingCounts {
  return { dislike: 0, like: 0, love: 0 };
}

export function sumRatingCounts(list: (RatingCounts | undefined)[]): RatingCounts {
  let dislike = 0;
  let like = 0;
  let love = 0;
  for (const c of list) {
    if (!c) continue;
    dislike += Math.max(0, Number(c.dislike) || 0);
    like += Math.max(0, Number(c.like) || 0);
    love += Math.max(0, Number(c.love) || 0);
  }
  return { dislike, like, love };
}

export function computeRatingSummary(counts?: RatingCounts | null): RatingSummary {
  const dislike = Math.max(0, Number(counts?.dislike) || 0);
  const like = Math.max(0, Number(counts?.like) || 0);
  const love = Math.max(0, Number(counts?.love) || 0);
  const total = dislike + like + love;

  if (total === 0) {
    return { dislike: 0, like: 0, love: 0, total: 0, matchPercent: null, score5: null };
  }

  // Netflix-inspired positive match score: Double-Like (love) = 1.0, Like = 0.88, Dislike = 0
  const weighted = like * 0.88 + love * 1.0;
  const matchPercent = Math.max(1, Math.min(100, Math.round((weighted / total) * 100)));
  const score5 =
    Math.round(((dislike * 1 + like * 4 + love * 5) / total) * 10) / 10;

  return {
    dislike,
    like,
    love,
    total,
    matchPercent,
    score5,
  };
}
