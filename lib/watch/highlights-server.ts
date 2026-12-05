export interface VideoHighlightMoment {
  startSeconds: number;
  timestampLabel: string;
  quote: string;
  author?: string;
  likesCount: number;
  source: "comment" | "chapter";
}

function parseTimestampToSeconds(raw: string): number | null {
  const parts = raw.trim().split(":").map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return null;
  if (parts.length === 2) {
    const [m, s] = parts;
    if (s >= 60) return null;
    return m * 60 + s;
  }
  if (parts.length === 3) {
    const [h, m, s] = parts;
    if (m >= 60 || s >= 60) return null;
    return h * 3600 + m * 60 + s;
  }
  return null;
}

function formatSecondsTimestamp(sec: number): string {
  const clean = Math.max(0, Math.floor(sec));
  const h = Math.floor(clean / 3600);
  const m = Math.floor((clean % 3600) / 60);
  const s = clean % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

function parseCompactCount(raw?: string): number {
  if (!raw) return 0;
  const cleaned = raw.trim().toUpperCase().replaceAll(",", "");
  const m = cleaned.match(/^([\d.]+)\s*([KMB])?$/);
  if (!m) return 0;
  const base = Number(m[1]);
  if (Number.isNaN(base)) return 0;
  const unit = m[2];
  if (unit === "K") return Math.round(base * 1_000);
  if (unit === "M") return Math.round(base * 1_000_000);
  if (unit === "B") return Math.round(base * 1_000_000_000);
  return Math.round(base);
}

function extractDescriptionChapters(html: string): VideoHighlightMoment[] {
  const descMatch = html.match(/"shortDescription":"((?:[^"\\]|\\.)*)"/);
  if (!descMatch?.[1]) return [];
  let description = "";
  try {
    description = JSON.parse(`"${descMatch[1]}"`) as string;
  } catch {
    return [];
  }

  const moments: VideoHighlightMoment[] = [];
  for (const line of description.split(/\r?\n/)) {
    const trimmed = line.trim();
    const m = trimmed.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*[-–—|]?\s+(.{3,100})$/);
    if (!m) continue;
    const sec = parseTimestampToSeconds(m[1]);
    if (sec === null || sec < 4) continue;
    moments.push({
      startSeconds: sec,
      timestampLabel: formatSecondsTimestamp(sec),
      quote: m[2].trim(),
      likesCount: 0,
      source: "chapter",
    });
  }
  return moments;
}

interface CommentMutationPayload {
  payload?: {
    commentEntityPayload?: {
      properties?: { content?: { content?: string } };
      author?: { displayName?: string };
      toolbar?: { likeCountLiked?: string; likeCountNotliked?: string };
    };
  };
}

function parseCommentsFromMutations(
  mutations: CommentMutationPayload[],
): VideoHighlightMoment[] {
  const results: VideoHighlightMoment[] = [];

  for (const mut of mutations) {
    const entity = mut?.payload?.commentEntityPayload;
    const fullText = entity?.properties?.content?.content?.trim();
    if (!fullText) continue;

    const likesStr =
      entity?.toolbar?.likeCountNotliked || entity?.toolbar?.likeCountLiked || "0";
    const likesCount = parseCompactCount(likesStr);
    const author = entity?.author?.displayName?.trim();

    // Extract ALL timestamped lines within a comment so multi-timestamp fan comments yield every moment
    const lines = fullText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    let pickedFromComment = 0;
    for (const line of lines) {
      const tsMatch = line.match(/\b(\d{1,2}:\d{2}(?::\d{2})?)\b/);
      if (!tsMatch) continue;

      const sec = parseTimestampToSeconds(tsMatch[1]);
      if (sec === null || sec < 4 || sec > 7200) continue;

      const cleanedQuote = line.replace(/\s+/g, " ").trim();
      const displayQuote =
        cleanedQuote.length > 120
          ? `${cleanedQuote.slice(0, 118).trim()}…`
          : cleanedQuote;

      results.push({
        startSeconds: sec,
        timestampLabel: formatSecondsTimestamp(sec),
        quote: displayQuote,
        author,
        likesCount,
        source: "comment",
      });
      pickedFromComment += 1;
      if (pickedFromComment >= 8) break;
    }
  }

  return results;
}

function extractNextCommentToken(obj: unknown): string | undefined {
  const str = JSON.stringify(obj);
  const m = str.match(/"continuationCommand":\{"token":"([^"]+)"/);
  return m?.[1];
}

/**
 * Extracts real viewer-comment timestamps and video chapter highlights from YouTube
 * so Hero previews jump directly to authentic fan-favorite moments.
 */
export async function getRealVideoHighlights(
  videoId: string,
): Promise<VideoHighlightMoment[]> {
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return [];

  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(5500),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    if (!res.ok) return [];
    const html = await res.text();

    const keyMatch = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/);
    const verMatch = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/);
    const dataMatch = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
    const rawInitial = dataMatch?.[1] ?? "";

    const chapters = extractDescriptionChapters(html);
    const commentTokMatch = rawInitial.match(
      /"engagementPanelSectionListRenderer"[\s\S]*?"panelIdentifier":"engagement-panel-comments-section"[\s\S]*?"token":"([^"]+)"/,
    );

    const commentMoments: VideoHighlightMoment[] = [];
    if (keyMatch?.[1] && commentTokMatch?.[1]) {
      const apiKey = keyMatch[1];
      const clientVersion = verMatch?.[1] || "2.20260101.00.00";
      let token: string | undefined = commentTokMatch[1];
      let page = 0;

      // Inspect up to 4 top-comment pages to gather rich timestamp highlights
      while (token && page < 4) {
        try {
          const cRes = await fetch(
            `https://www.youtube.com/youtubei/v1/next?key=${encodeURIComponent(apiKey)}`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                context: {
                  client: {
                    clientName: "WEB",
                    clientVersion,
                    hl: "en",
                    gl: "US",
                  },
                },
                continuation: token,
              }),
              signal: AbortSignal.timeout(4500),
            },
          );
          if (!cRes.ok) break;
          const cJson = (await cRes.json()) as {
            frameworkUpdates?: {
              entityBatchUpdate?: { mutations?: CommentMutationPayload[] };
            };
          };
          const muts = cJson?.frameworkUpdates?.entityBatchUpdate?.mutations ?? [];
          commentMoments.push(...parseCommentsFromMutations(muts));
          if (commentMoments.length >= 28) break;
          token = extractNextCommentToken(cJson);
          page += 1;
        } catch {
          break;
        }
      }
    }

    // Score by likes + exciting reaction words, deduplicate moments within 12s
    const scored = [...commentMoments, ...chapters].sort((a, b) => {
      if (a.source !== b.source) return a.source === "comment" ? -1 : 1;
      const excitingRe =
        /(ㅋ|ㅎ|귀여|웃겨|레전드|미쳤|lmao|lol|haha|wkwk|ngakak|lucu|gemes|funny|cute|hilarious|chaos|best|legend|iconic|fav|replay|😭|😂|🤣|🔥|💀|❤️)/i;
      const excitingA = excitingRe.test(a.quote) ? 35 : 0;
      const excitingB = excitingRe.test(b.quote) ? 35 : 0;
      return b.likesCount + excitingB - (a.likesCount + excitingA);
    });

    const unique: VideoHighlightMoment[] = [];
    for (const item of scored) {
      const tooClose = unique.some(
        (existing) => Math.abs(existing.startSeconds - item.startSeconds) < 12,
      );
      if (!tooClose) {
        unique.push(item);
      }
      if (unique.length >= 24) break;
    }

    return unique;
  } catch {
    return [];
  }
}
