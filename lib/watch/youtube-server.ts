import {
  ALL_WATCH_EPISODES,
  OFFICIAL_YOUTUBE_CHANNEL_ID,
  WATCH_SERIES,
  type WatchEpisode,
} from "@/lib/watch/catalog";

interface EnrichedVideoMeta {
  videoId: string;
  publishedAt?: string;
  description?: string;
  duration?: string;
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

async function fetchRssDatesForPlaylists(): Promise<Map<string, EnrichedVideoMeta>> {
  const map = new Map<string, EnrichedVideoMeta>();
  const playlistIds = [
    ...WATCH_SERIES.flatMap((s) => s.playlistIds.map((p) => p.id)),
  ];

  const feedUrls = [
    `https://www.youtube.com/feeds/videos.xml?channel_id=${OFFICIAL_YOUTUBE_CHANNEL_ID}`,
    ...playlistIds.map((id) => `https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`),
  ];

  const results = await Promise.allSettled(
    feedUrls.map(async (url) => {
      const res = await fetch(url, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      });
      if (!res.ok) return "";
      return res.text();
    })
  );

  for (const r of results) {
    if (r.status !== "fulfilled" || !r.value) continue;
    const entries = r.value.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];
    for (const entry of entries) {
      const vidMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i);
      const pubMatch = entry.match(/<published>([^<]+)<\/published>/i);
      const descMatch = entry.match(/<media:description>([\s\S]*?)<\/media:description>/i);
      const videoId = vidMatch?.[1]?.trim();
      if (!videoId) continue;
      map.set(videoId, {
        videoId,
        publishedAt: pubMatch?.[1]?.trim(),
        description: descMatch?.[1] ? decodeXml(descMatch[1].trim()).slice(0, 420) : undefined,
      });
    }
  }

  return map;
}

async function fetchYouTubeApiEnrichment(
  videoIds: string[]
): Promise<Map<string, EnrichedVideoMeta>> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  const map = new Map<string, EnrichedVideoMeta>();
  if (!apiKey || videoIds.length === 0) return map;

  // YouTube Data API v3 accepts up to 50 IDs per request
  const chunks: string[][] = [];
  for (let i = 0; i < videoIds.length; i += 50) {
    chunks.push(videoIds.slice(i, i + 50));
  }

  await Promise.allSettled(
    chunks.map(async (chunk) => {
      const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${chunk.join(
        ","
      )}&key=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(6000),
      });
      if (!res.ok) return;
      const json = (await res.json()) as {
        items?: {
          id: string;
          snippet?: { publishedAt?: string; description?: string };
          contentDetails?: { duration?: string };
        }[];
      };
      for (const item of json.items ?? []) {
        map.set(item.id, {
          videoId: item.id,
          publishedAt: item.snippet?.publishedAt,
          description: item.snippet?.description?.slice(0, 420),
          duration: item.contentDetails?.duration
            ? parseIso8601Duration(item.contentDetails.duration)
            : undefined,
        });
      }
    })
  );

  return map;
}

export async function getEnrichedWatchCatalog(): Promise<{
  source: "youtube-api-v3" | "official-rss+manifest";
  episodesById: Record<string, Partial<WatchEpisode>>;
}> {
  const hasApiKey = Boolean(process.env.YOUTUBE_API_KEY?.trim());
  const allIds = ALL_WATCH_EPISODES.map((e) => e.videoId);

  const [rssMap, apiMap] = await Promise.all([
    fetchRssDatesForPlaylists(),
    hasApiKey ? fetchYouTubeApiEnrichment(allIds) : Promise.resolve(new Map()),
  ]);

  const merged: Record<string, Partial<WatchEpisode>> = {};
  for (const id of allIds) {
    const rss = rssMap.get(id);
    const api = apiMap.get(id);
    if (rss || api) {
      merged[id] = {
        publishedAt: api?.publishedAt ?? rss?.publishedAt,
        description: api?.description ?? rss?.description,
        duration: api?.duration,
      };
    }
  }

  return {
    source: hasApiKey && apiMap.size > 0 ? "youtube-api-v3" : "official-rss+manifest",
    episodesById: merged,
  };
}
