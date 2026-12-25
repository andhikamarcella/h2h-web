import {
  ALL_WATCH_EPISODES,
  INITIAL_WATCH_SHORTS,
  OFFICIAL_YOUTUBE_CHANNEL_ID,
  WATCH_SERIES,
  detectMembers,
  extractEpisodeNumber,
  getAdjacentEpisodes,
  getEpisodeByVideoId,
  getSeriesBySlug,
  parseDurationToSeconds,
  type SeriesSlug,
  type WatchEpisode,
  type WatchSeries,
  type WatchShort,
} from "@/lib/watch/catalog";
import {
  CURATED_HEARTFLIX_SHELVES,
  getCuratedItemTitle,
} from "@/lib/watch/curated-shelves";

const UULF_LONG_FORM_PLAYLIST_ID = `UULF${OFFICIAL_YOUTUBE_CHANNEL_ID.slice(2)}`;
const UUSH_SHORTS_PLAYLIST_ID = `UUSH${OFFICIAL_YOUTUBE_CHANNEL_ID.slice(2)}`;
const PRESENTS_PLAYLIST_ID = "PLHhitGId-8_9aLsTwJimaXZcjGBlPzrlh";

interface DiscoveredFeedVideo {
  videoId: string;
  title?: string;
  publishedAt?: string;
  description?: string;
  duration?: string;
  isShort?: boolean;
  viewCountText?: string;
  playlistSeriesSlug?: SeriesSlug;
  playlistCollection?: string;
  orderIndex?: number;
}

function parseIso8601Duration(iso: string): string | undefined {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return undefined;
  const h = Number(m[1] || 0);
  const mins = Number(m[2] || 0);
  const secs = Number(m[3] || 0);
  const ss = String(secs).padStart(2, "0");
  if (h > 0) {
    return `${h}:${String(mins).padStart(2, "0")}:${ss}`;
  }
  return `${mins}:${ss}`;
}

function decodeXml(str: string): string {
  return str
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function extractTag(block: string, tag: string): string {
  const match = block.match(
    new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"),
  );
  return match?.[1] ? decodeXml(match[1].trim()) : "";
}

function fetchOptions(forceRefresh: boolean, revalidateSeconds = 300): RequestInit & { next?: { revalidate: number } } {
  return forceRefresh
    ? { cache: "no-store", signal: AbortSignal.timeout(7000) }
    : { next: { revalidate: revalidateSeconds }, signal: AbortSignal.timeout(7000) };
}

function classifySeriesSlug(
  title: string,
  playlistSeriesSlug?: SeriesSlug,
): SeriesSlug {
  if (playlistSeriesSlug) return playlistSeriesSlug;
  if (/둘셋하투하|two\s*three\s*h2h/i.test(title)) return "two-three-h2h";
  if (/hearts\s*chase|하츠체이스/i.test(title)) return "hearts-chase";
  if (/s2cret\s*diary|시크릿\s*다이어리/i.test(title)) return "s2cret-diary";
  if (/crunchy\s*hearts|크런치\s*하츠/i.test(title)) return "crunchy-hearts";
  if (/\bbh2nd\b|behind|season['’]?s\s*greetings/i.test(title)) return "bh2nd";
  if (
    /\[?\s*vlog\s*\]?|방가방가|어느\s*주은\s*날|이안에\s*너\s*있다|셋로그|setlog|holiday/i.test(
      title,
    )
  ) {
    return "solo-unit-vlogs";
  }
  return "stages-specials";
}

function parseRssEntries(xml: string): DiscoveredFeedVideo[] {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];
  const parsed: DiscoveredFeedVideo[] = [];
  entries.forEach((entry, idx) => {
    const videoId = extractTag(entry, "yt:videoId");
    if (!videoId) return;
    const title = extractTag(entry, "title");
    const publishedAt = extractTag(entry, "published");
    const description = extractTag(entry, "media:description").slice(0, 420);
    const linkMatch = entry.match(/<link[^>]+href="([^"]+)"/i);
    const isShort = Boolean(linkMatch?.[1]?.includes("/shorts/"));
    parsed.push({
      videoId,
      title: title || undefined,
      publishedAt: publishedAt || undefined,
      description: description || undefined,
      isShort,
      orderIndex: idx,
    });
  });
  return parsed;
}

function extractYtInitialData(html: string): Record<string, unknown> | null {
  const m = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/);
  if (!m?.[1]) return null;
  try {
    return JSON.parse(m[1]) as Record<string, unknown>;
  } catch {
    return null;
  }
}

interface YtGridTabItem {
  richItemRenderer?: {
    content?: {
      shortsLockupViewModel?: {
        onTap?: {
          innertubeCommand?: {
            reelWatchEndpoint?: { videoId?: string };
          };
        };
        overlayMetadata?: {
          primaryText?: { content?: string };
          secondaryText?: { content?: string };
        };
      };
      lockupViewModel?: {
        contentId?: string;
        metadata?: {
          lockupMetadataViewModel?: {
            title?: { content?: string };
          };
        };
        contentImage?: {
          thumbnailViewModel?: {
            overlays?: {
              thumbnailBottomOverlayViewModel?: {
                badges?: { thumbnailBadgeViewModel?: { text?: string } }[];
              };
              thumbnailOverlayBadgeViewModel?: {
                thumbnailBadges?: { thumbnailBadgeViewModel?: { text?: string } }[];
              };
            }[];
          };
        };
      };
      videoRenderer?: {
        videoId?: string;
        title?: { runs?: { text?: string }[] };
        lengthText?: { simpleText?: string };
      };
    };
  };
  continuationItemRenderer?: {
    continuationEndpoint?: {
      continuationCommand?: { token?: string };
    };
  };
}

function extractInnertubeConfig(html: string): {
  apiKey?: string;
  clientVersion: string;
} {
  const keyMatch = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/);
  const verMatch = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/);
  return {
    apiKey: keyMatch?.[1],
    clientVersion: verMatch?.[1] || "2.20260101.00.00",
  };
}

function extractRichGridContents(data: Record<string, unknown> | null): YtGridTabItem[] {
  if (!data) return [];
  const contents = data.contents as
    | {
        twoColumnBrowseResultsRenderer?: {
          tabs?: {
            tabRenderer?: {
              content?: {
                richGridRenderer?: { contents?: YtGridTabItem[] };
              };
            };
          }[];
        };
      }
    | undefined;
  const tabs = contents?.twoColumnBrowseResultsRenderer?.tabs ?? [];
  const tab = tabs.find((t) => t.tabRenderer?.content?.richGridRenderer);
  return tab?.tabRenderer?.content?.richGridRenderer?.contents ?? [];
}

function extractContinuationItems(json: unknown): YtGridTabItem[] {
  const actions = (
    json as {
      onResponseReceivedActions?: {
        appendContinuationItemsAction?: {
          continuationItems?: YtGridTabItem[];
        };
      }[];
    } | null
  )?.onResponseReceivedActions;
  if (!Array.isArray(actions)) return [];
  for (const act of actions) {
    const items = act.appendContinuationItemsAction?.continuationItems;
    if (Array.isArray(items)) return items;
  }
  return [];
}

function extractNextContinuationToken(items: YtGridTabItem[]): string | undefined {
  for (let i = items.length - 1; i >= 0; i--) {
    const token =
      items[i]?.continuationItemRenderer?.continuationEndpoint?.continuationCommand
        ?.token;
    if (token) return token;
  }
  return undefined;
}

async function fetchInnertubeContinuation(
  apiKey: string,
  clientVersion: string,
  token: string,
): Promise<YtGridTabItem[]> {
  const res = await fetch(
    `https://www.youtube.com/youtubei/v1/browse?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      },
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
      signal: AbortSignal.timeout(5000),
    },
  );
  if (!res.ok) return [];
  const json = await res.json();
  return extractContinuationItems(json);
}

async function fetchChannelTabShorts(forceRefresh: boolean): Promise<DiscoveredFeedVideo[]> {
  try {
    const res = await fetch(
      "https://www.youtube.com/@hearts2hearts.official/shorts",
      {
        ...fetchOptions(forceRefresh, 300),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
      },
    );
    if (!res.ok) return [];
    const html = await res.text();
    const { apiKey, clientVersion } = extractInnertubeConfig(html);
    let pageItems = extractRichGridContents(extractYtInitialData(html));
    const list: DiscoveredFeedVideo[] = [];
    const seenIds = new Set<string>();

    const collectPage = (items: YtGridTabItem[]) => {
      for (const item of items) {
        const svm = item.richItemRenderer?.content?.shortsLockupViewModel;
        const videoId =
          svm?.onTap?.innertubeCommand?.reelWatchEndpoint?.videoId?.trim();
        if (!videoId || seenIds.has(videoId)) continue;
        seenIds.add(videoId);
        list.push({
          videoId,
          title: svm?.overlayMetadata?.primaryText?.content?.trim() || undefined,
          viewCountText:
            svm?.overlayMetadata?.secondaryText?.content?.trim() || undefined,
          isShort: true,
          orderIndex: list.length,
        });
      }
    };

    collectPage(pageItems);

    let nextToken = extractNextContinuationToken(pageItems);
    let pageCount = 1;
    // Paginate through all Shorts pages on YouTube without artificial caps
    while (nextToken && apiKey && pageCount < 60) {
      try {
        pageItems = await fetchInnertubeContinuation(
          apiKey,
          clientVersion,
          nextToken,
        );
        if (pageItems.length === 0) break;
        collectPage(pageItems);
        nextToken = extractNextContinuationToken(pageItems);
        pageCount += 1;
      } catch {
        break;
      }
    }

    return list;
  } catch {
    return [];
  }
}

async function fetchChannelTabVideos(forceRefresh: boolean): Promise<DiscoveredFeedVideo[]> {
  try {
    const res = await fetch(
      "https://www.youtube.com/@hearts2hearts.official/videos",
      {
        ...fetchOptions(forceRefresh, 300),
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
      },
    );
    if (!res.ok) return [];
    const html = await res.text();
    const items = extractRichGridContents(extractYtInitialData(html));
    const list: DiscoveredFeedVideo[] = [];
    items.forEach((item, idx) => {
      const lvm = item.richItemRenderer?.content?.lockupViewModel;
      if (lvm?.contentId) {
        let dur: string | undefined;
        for (const ov of lvm.contentImage?.thumbnailViewModel?.overlays ?? []) {
          const badges =
            ov.thumbnailBottomOverlayViewModel?.badges ??
            ov.thumbnailOverlayBadgeViewModel?.thumbnailBadges ??
            [];
          for (const b of badges) {
            if (b.thumbnailBadgeViewModel?.text && /^\d+:\d+/.test(b.thumbnailBadgeViewModel.text)) {
              dur = b.thumbnailBadgeViewModel.text;
            }
          }
        }
        list.push({
          videoId: lvm.contentId,
          title: lvm.metadata?.lockupMetadataViewModel?.title?.content?.trim(),
          duration: dur,
          isShort: false,
          orderIndex: idx,
        });
        return;
      }

      const vr = item.richItemRenderer?.content?.videoRenderer;
      if (vr?.videoId) {
        list.push({
          videoId: vr.videoId,
          title: vr.title?.runs?.map((r) => r.text ?? "").join("").trim() || undefined,
          duration: vr.lengthText?.simpleText,
          isShort: false,
          orderIndex: idx,
        });
      }
    });
    return list;
  } catch {
    return [];
  }
}

async function fetchYouTubeApiEnrichment(
  videoIds: string[],
  forceRefresh: boolean,
): Promise<Map<string, Partial<DiscoveredFeedVideo>>> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const map = new Map<string, Partial<DiscoveredFeedVideo>>();
  if (!apiKey || videoIds.length === 0) return map;

  const chunks: string[][] = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    chunks.push(videoIds.slice(i, i + 50));
  }

  await Promise.allSettled(
    chunks.map(async (chunk) => {
      const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${chunk.join(
        ",",
      )}&key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, fetchOptions(forceRefresh, 300));
      if (!res.ok) return;
      const json = (await res.json()) as {
        items?: {
          id: string;
          snippet?: { title?: string; publishedAt?: string; description?: string };
          contentDetails?: { duration?: string };
        }[];
      };
      for (const item of json.items ?? []) {
        map.set(item.id, {
          videoId: item.id,
          title: item.snippet?.title,
          publishedAt: item.snippet?.publishedAt,
          description: item.snippet?.description?.slice(0, 420),
          duration: item.contentDetails?.duration
            ? parseIso8601Duration(item.contentDetails.duration)
            : undefined,
        });
      }
    }),
  );

  return map;
}

export async function getLiveShorts(forceRefresh = false): Promise<{
  shorts: WatchShort[];
  source: "live" | "fallback";
}> {
  const uushUrl = `https://www.youtube.com/feeds/videos.xml?playlist_id=${UUSH_SHORTS_PLAYLIST_ID}`;
  const [rssText, tabShorts] = await Promise.all([
    fetch(uushUrl, fetchOptions(forceRefresh, 300))
      .then((r) => (r.ok ? r.text() : ""))
      .catch(() => ""),
    fetchChannelTabShorts(forceRefresh),
  ]);

  const rssShorts = rssText ? parseRssEntries(rssText) : [];
  if (rssShorts.length === 0 && tabShorts.length === 0) {
    return { shorts: INITIAL_WATCH_SHORTS, source: "fallback" };
  }

  const byId = new Map<string, DiscoveredFeedVideo>();

  // RSS Shorts carry authoritative ISO publishedAt timestamps
  for (const item of rssShorts) {
    byId.set(item.videoId, { ...item, isShort: true });
  }

  // Merge rich Shorts tab (up to ~48 Shorts + live viewCountText)
  for (const item of tabShorts) {
    const existing = byId.get(item.videoId);
    if (existing) {
      byId.set(item.videoId, {
        ...item,
        ...existing,
        title: existing.title ?? item.title,
        viewCountText: item.viewCountText ?? existing.viewCountText,
      });
    } else {
      byId.set(item.videoId, { ...item, isShort: true });
    }
  }

  // Preserve exact channel recency order: RSS (newest -> older), then ALL paginated tabShorts, plus baseline curated fallbacks
  const orderedIds: string[] = [];
  const seen = new Set<string>();
  for (const item of [...rssShorts, ...tabShorts]) {
    if (!seen.has(item.videoId)) {
      seen.add(item.videoId);
      orderedIds.push(item.videoId);
    }
  }
  for (const base of INITIAL_WATCH_SHORTS) {
    if (!seen.has(base.videoId)) {
      seen.add(base.videoId);
      byId.set(base.videoId, {
        videoId: base.videoId,
        title: base.title,
        publishedAt: base.publishedAt,
        viewCountText: base.viewCountText,
        isShort: true,
      });
      orderedIds.push(base.videoId);
    }
  }

  const shorts: WatchShort[] = orderedIds.map((videoId) => {
    const meta = byId.get(videoId);
    const title = meta?.title || "Hearts2Hearts Official Short";
    return {
      videoId,
      title,
      publishedAt: meta?.publishedAt,
      viewCountText: meta?.viewCountText,
      members: detectMembers(title),
      thumbnailPortrait: `https://i.ytimg.com/vi/${videoId}/oar2.jpg`,
      thumbnailFallback: `https://i.ytimg.com/vi/${videoId}/hq720.jpg`,
      youtubeUrl: `https://www.youtube.com/shorts/${videoId}`,
    };
  });

  return { shorts, source: "live" };
}

export async function getEnrichedWatchCatalog(forceRefresh = false): Promise<{
  fetchedAt: string;
  source: "youtube-api-v3" | "official-rss+live";
  episodesById: Record<string, Partial<WatchEpisode>>;
  newEpisodes: WatchEpisode[];
  recentlyAddedIds: string[];
  shorts: WatchShort[];
}> {
  const hasApiKey = Boolean(process.env.YOUTUBE_API_KEY?.trim());
  const staticEpisodeIds = new Set(ALL_WATCH_EPISODES.map((e) => e.videoId));

  interface PlaylistFeedSpec {
    url: string;
    seriesSlug?: SeriesSlug;
    collection?: string;
    isLongFormChannel?: boolean;
  }

  const feedSpecs: PlaylistFeedSpec[] = [
    {
      url: `https://www.youtube.com/feeds/videos.xml?playlist_id=${UULF_LONG_FORM_PLAYLIST_ID}`,
      isLongFormChannel: true,
    },
    {
      url: `https://www.youtube.com/feeds/videos.xml?channel_id=${OFFICIAL_YOUTUBE_CHANNEL_ID}`,
    },
    {
      url: `https://www.youtube.com/feeds/videos.xml?playlist_id=${PRESENTS_PLAYLIST_ID}`,
    },
    ...WATCH_SERIES.flatMap((s) =>
      s.playlistIds.map((p) => ({
        url: `https://www.youtube.com/feeds/videos.xml?playlist_id=${p.id}`,
        seriesSlug: s.slug,
        collection: p.label,
      })),
    ),
  ];

  const [rssResults, videosTab, liveShortsRes] = await Promise.all([
    Promise.allSettled(
      feedSpecs.map(async (spec) => {
        const res = await fetch(spec.url, fetchOptions(forceRefresh, 300));
        const xml = res.ok ? await res.text() : "";
        return { spec, entries: xml ? parseRssEntries(xml) : [] };
      }),
    ),
    fetchChannelTabVideos(forceRefresh),
    getLiveShorts(forceRefresh),
  ]);

  const shortIdSet = new Set(liveShortsRes.shorts.map((s) => s.videoId));
  const seriesBySlug = new Map(WATCH_SERIES.map((s) => [s.slug, s]));
  const discoveredById = new Map<string, DiscoveredFeedVideo>();
  const channelOrderIds: string[] = [];

  for (const res of rssResults) {
    if (res.status !== "fulfilled") continue;
    const { spec, entries } = res.value;
    for (const entry of entries) {
      if (entry.isShort || shortIdSet.has(entry.videoId)) continue;
      if (spec.isLongFormChannel) {
        channelOrderIds.push(entry.videoId);
      }
      const existing = discoveredById.get(entry.videoId);
      discoveredById.set(entry.videoId, {
        ...existing,
        ...entry,
        title: entry.title ?? existing?.title,
        publishedAt: entry.publishedAt ?? existing?.publishedAt,
        description: entry.description ?? existing?.description,
        playlistSeriesSlug: spec.seriesSlug ?? existing?.playlistSeriesSlug,
        playlistCollection: spec.collection ?? existing?.playlistCollection,
      });
    }
  }

  for (const item of videosTab) {
    if (item.isShort || shortIdSet.has(item.videoId)) continue;
    if (!channelOrderIds.includes(item.videoId)) {
      channelOrderIds.push(item.videoId);
    }
    const existing = discoveredById.get(item.videoId);
    discoveredById.set(item.videoId, {
      ...item,
      ...existing,
      title: existing?.title ?? item.title,
      duration: existing?.duration ?? item.duration,
      publishedAt: existing?.publishedAt ?? item.publishedAt,
    });
  }

  const allKnownAndNewIds = Array.from(
    new Set([...staticEpisodeIds, ...discoveredById.keys()]),
  );

  const apiMap = hasApiKey
    ? await fetchYouTubeApiEnrichment(allKnownAndNewIds, forceRefresh)
    : new Map<string, Partial<DiscoveredFeedVideo>>();

  const episodesById: Record<string, Partial<WatchEpisode>> = {};
  for (const id of staticEpisodeIds) {
    const disc = discoveredById.get(id);
    const api = apiMap.get(id);
    if (disc || api) {
      const nextDuration = api?.duration ?? disc?.duration;
      episodesById[id] = {
        publishedAt: api?.publishedAt ?? disc?.publishedAt,
        description: api?.description ?? disc?.description,
        duration: nextDuration,
        durationSeconds: nextDuration
          ? parseDurationToSeconds(nextDuration)
          : undefined,
      };
    }
  }

  // Construct brand-new discovered WatchEpisode entries not yet in static manifest
  const newEpisodes: WatchEpisode[] = [];
  for (const [videoId, disc] of discoveredById.entries()) {
    if (staticEpisodeIds.has(videoId)) continue;
    if (shortIdSet.has(videoId)) continue;

    const api = apiMap.get(videoId);
    const title = api?.title ?? disc.title;
    if (!title) continue;

    const seriesSlug = classifySeriesSlug(title, disc.playlistSeriesSlug);
    const parentSeries = seriesBySlug.get(seriesSlug);
    const duration = api?.duration ?? disc.duration ?? "12:00";
    const durationSeconds = parseDurationToSeconds(duration);
    // Guard against stray sub-65s Short/teaser sneaking into long-form episode feed
    if (durationSeconds > 0 && durationSeconds <= 62 && !disc.playlistSeriesSlug) {
      continue;
    }

    newEpisodes.push({
      videoId,
      title,
      seriesSlug,
      seriesTitle: parentSeries?.title ?? "Stages, MVs & Specials",
      collection: disc.playlistCollection,
      episodeNumber: extractEpisodeNumber(title),
      duration,
      durationSeconds,
      thumbnail: `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
      thumbnailFallback: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      publishedAt: api?.publishedAt ?? disc.publishedAt,
      description: api?.description ?? disc.description,
      members: detectMembers(title),
      youtubeUrl: `https://www.youtube.com/watch?v=${videoId}`,
    });
  }

  // Build authoritative live recentlyAddedIds ordered newest-first from UULF + /videos
  const recentlyAddedIds = Array.from(
    new Set(
      channelOrderIds.filter(
        (id) => !shortIdSet.has(id) && (staticEpisodeIds.has(id) || newEpisodes.some((n) => n.videoId === id)),
      ),
    ),
  ).slice(0, 16);

  return {
    fetchedAt: new Date().toISOString(),
    source: hasApiKey && apiMap.size > 0 ? "youtube-api-v3" : "official-rss+live",
    episodesById,
    newEpisodes,
    recentlyAddedIds,
    shorts: liveShortsRes.shorts,
  };
}

/**
 * Resolves any Hearts2Hearts episode (static catalog, live RSS/tab discovery,
 * Shorts, or any valid YouTube videoId via oEmbed) so /watch/player/[videoId]
 * never 404s for valid YouTube videos.
 */
export async function resolveWatchEpisode(videoId: string): Promise<{
  episode: WatchEpisode;
  series: WatchSeries | null;
  prev: WatchEpisode | null;
  next: WatchEpisode | null;
} | null> {
  const cleanId = videoId.trim();
  const staticEp = getEpisodeByVideoId(cleanId);
  if (staticEp) {
    const adj = getAdjacentEpisodes(staticEp.videoId);
    return {
      episode: staticEp,
      series: adj.series,
      prev: adj.prev,
      next: adj.next,
    };
  }

  if (!/^[a-zA-Z0-9_-]{11}$/.test(cleanId)) {
    return null;
  }

  // Check curated Heartflix shelves first so guest variety, collabs & 2026 holiday vlogs play directly in Heartflix
  for (const shelf of CURATED_HEARTFLIX_SHELVES) {
    const idx = shelf.items.findIndex((it) => it.youtubeId === cleanId);
    if (idx !== -1) {
      const toEp = (it: (typeof shelf.items)[number]): WatchEpisode => {
        const vid = it.youtubeId!;
        const title = getCuratedItemTitle(it, false);
        const dur = it.duration || "0:00";
        return {
          videoId: vid,
          title,
          seriesSlug: shelf.id === "holiday-vlogs-2026" ? "solo-unit-vlogs" : "two-three-h2h",
          seriesTitle: shelf.title.en,
          collection: it.channel || it.platform || shelf.title.en,
          duration: dur,
          durationSeconds: parseDurationToSeconds(dur),
          thumbnail: `https://i.ytimg.com/vi/${vid}/maxresdefault.jpg`,
          thumbnailFallback: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
          publishedAt: it.releaseDate,
          description: it.description?.en,
          members: it.featuredMembers.includes("all")
            ? ["JIWOO", "CARMEN", "YUHA", "STELLA", "JUUN", "A-NA", "IAN", "YE-ON"]
            : it.featuredMembers.map((m) => m.toUpperCase()),
          youtubeUrl: `https://www.youtube.com/watch?v=${vid}`,
        };
      };
      const current = shelf.items[idx];
      const playableItems = shelf.items.filter((it) => Boolean(it.youtubeId));
      const pIdx = playableItems.findIndex((it) => it.youtubeId === cleanId);
      const prev = pIdx > 0 ? toEp(playableItems[pIdx - 1]) : null;
      const next = pIdx >= 0 && pIdx < playableItems.length - 1 ? toEp(playableItems[pIdx + 1]) : null;
      const parentSeries =
        getSeriesBySlug(shelf.id === "holiday-vlogs-2026" ? "solo-unit-vlogs" : "two-three-h2h") ??
        null;
      return {
        episode: toEp(current),
        series: parentSeries,
        prev,
        next,
      };
    }
  }

  try {
    const catalog = await getEnrichedWatchCatalog(false);
    const liveEp = catalog.newEpisodes.find((e) => e.videoId === cleanId);
    if (liveEp) {
      const series = getSeriesBySlug(liveEp.seriesSlug) ?? null;
      return { episode: liveEp, series, prev: null, next: null };
    }

    const liveShort = catalog.shorts.find((s) => s.videoId === cleanId);
    if (liveShort) {
      const series = getSeriesBySlug("stages-specials") ?? null;
      return {
        episode: {
          videoId: liveShort.videoId,
          title: liveShort.title,
          seriesSlug: "stages-specials",
          seriesTitle: series?.title ?? "Stages, MVs & Specials",
          collection: "YouTube Shorts",
          duration: "0:45",
          durationSeconds: 45,
          thumbnail: liveShort.thumbnailFallback,
          thumbnailFallback: liveShort.thumbnailPortrait,
          publishedAt: liveShort.publishedAt,
          members: liveShort.members,
          youtubeUrl: liveShort.youtubeUrl,
        },
        series,
        prev: null,
        next: null,
      };
    }
  } catch {
    // Fall through to oEmbed lookup
  }

  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${cleanId}`,
      )}&format=json`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4500) },
    );
    if (res.ok) {
      const data = (await res.json()) as { title?: string };
      const title = data.title?.trim() || "Hearts2Hearts Official Video";
      const seriesSlug = classifySeriesSlug(title);
      const series = getSeriesBySlug(seriesSlug) ?? null;
      return {
        episode: {
          videoId: cleanId,
          title,
          seriesSlug,
          seriesTitle: series?.title ?? "Stages, MVs & Specials",
          episodeNumber: extractEpisodeNumber(title),
          duration: "0:00",
          durationSeconds: 0,
          thumbnail: `https://i.ytimg.com/vi/${cleanId}/maxresdefault.jpg`,
          thumbnailFallback: `https://i.ytimg.com/vi/${cleanId}/hqdefault.jpg`,
          members: detectMembers(title),
          youtubeUrl: `https://www.youtube.com/watch?v=${cleanId}`,
        },
        series,
        prev: null,
        next: null,
      };
    }
  } catch {
    // Not available on YouTube
  }

  return null;
}
