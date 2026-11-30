import { NextResponse } from "next/server";
import { getLiveShorts } from "@/lib/watch/youtube-server";

export const runtime = "nodejs";
export const revalidate = 300; // 5 minutes live refresh

export interface LiveUpdateItem {
  id: string;
  videoId?: string;
  title: string;
  publishedAt: string;
  url: string;
  thumbnailUrl?: string;
  sourceName: string;
  sourceKind: "Official Live Feed" | "Official Milestone Archive";
  category: "YouTube" | "Shorts" | "Music" | "Tour" | "Award" | "Merchandise";
  summary: string;
  viewCountText?: string;
}

const YOUTUBE_CHANNEL_ID = "UC7Q3HUnJA3nvjZR2JeMn2Cw";
const UULF_RSS_URL = `https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${YOUTUBE_CHANNEL_ID.slice(2)}`;
const CHANNEL_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

const VERIFIED_ARCHIVE_UPDATES: LiveUpdateItem[] = [
  {
    id: "archive-mama-2026",
    title: "2026 MAMA Awards — 'ICONIC HEART + RUDE!' Stage & Triple Crown Energy",
    publishedAt: "2026-11-20T15:00:00Z",
    url: "https://www.youtube.com/watch?v=XKo65ZqapTU",
    thumbnailUrl: "https://i.ytimg.com/vi/XKo65ZqapTU/maxresdefault.jpg",
    sourceName: "@hearts2hearts.official / Mnet",
    sourceKind: "Official Milestone Archive",
    category: "Award",
    summary: "Hearts2Hearts delivered an explosive 2026 MAMA stage featuring 'ICONIC HEART' & 'RUDE!' dance breaks.",
  },
  {
    id: "archive-next-chapter",
    title: "New Single 'Next Chapter' MV & Moonride Collaboration",
    publishedAt: "2026-10-16T09:00:00Z",
    url: "https://www.youtube.com/watch?v=lu9GinsuyUQ",
    thumbnailUrl: "https://i.ytimg.com/vi/lu9GinsuyUQ/maxresdefault.jpg",
    sourceName: "Hearts2Hearts Official",
    sourceKind: "Official Milestone Archive",
    category: "Music",
    summary: "Autumn release 'Next Chapter' alongside the special Kia collaboration film 'Moonride'.",
  },
  {
    id: "archive-iconic-heart",
    title: "Japan 1st Single 'ICONIC HEART' Released",
    publishedAt: "2026-08-12T00:00:00Z",
    url: "https://hearts2heartsofficial.jp/discography/",
    thumbnailUrl: "https://i.ytimg.com/vi/chl0R8C4NJ8/maxresdefault.jpg",
    sourceName: "Hearts2Hearts Japan Official",
    sourceKind: "Official Milestone Archive",
    category: "Music",
    summary: "Japan debut single album featuring 'ICONIC HEART', 'Lemon Tang (Japanese Ver.)', and 'RUDE! (Japanese Ver.)'.",
  },
  {
    id: "archive-lemon-tang",
    title: "The 2nd Mini Album 'Lemon Tang' Out Now",
    publishedAt: "2026-06-22T09:00:00Z",
    url: "https://www.youtube.com/watch?v=1VqxWNwgf5Q",
    thumbnailUrl: "https://i.ytimg.com/vi/1VqxWNwgf5Q/maxresdefault.jpg",
    sourceName: "SMTOWN Official",
    sourceKind: "Official Milestone Archive",
    category: "Music",
    summary: "Refreshing summer mini-album featuring 'Lemon Tang', '15-LOVE', 'Baby Steps', 'heart emoji (♡)', 'Secret Recipe', and 'RUDE!'.",
  },
];

function decodeXmlEntities(input: string): string {
  return input
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'");
}

function extractTag(block: string, tag: string): string {
  const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, "i"));
  return match?.[1] ? decodeXmlEntities(match[1].trim()) : "";
}

function parseYouTubeAtom(xml: string, limit = 15): LiveUpdateItem[] {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];
  return entries.slice(0, limit).map((entry) => {
    const videoId = extractTag(entry, "yt:videoId");
    const title = extractTag(entry, "title");
    const publishedAt = extractTag(entry, "published");
    const linkMatch = entry.match(/<link[^>]+href="([^"]+)"/i);
    const url =
      linkMatch?.[1] ||
      (videoId
        ? `https://www.youtube.com/watch?v=${videoId}`
        : "https://www.youtube.com/@hearts2hearts.official");
    const isShort = url.includes("/shorts/");
    const thumbnailUrl = videoId
      ? isShort
        ? `https://i.ytimg.com/vi/${videoId}/oar2.jpg`
        : `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
      : undefined;

    return {
      id: `yt-${videoId || Math.random().toString(36).slice(2)}`,
      videoId: videoId || undefined,
      title: title || "Official Hearts2Hearts Upload",
      publishedAt: publishedAt || new Date().toISOString(),
      url,
      thumbnailUrl,
      sourceName: "@hearts2hearts.official (YouTube Live)",
      sourceKind: "Official Live Feed",
      category: isShort ? "Shorts" : "YouTube",
      summary: isShort
        ? "Official Hearts2Hearts YouTube Short from @hearts2hearts.official."
        : "Official full upload from Hearts2Hearts' YouTube channel.",
    };
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const forceRefresh = searchParams.get("refresh") === "1";

  let liveYouTube: LiveUpdateItem[] = [];
  let feedStatus: "live" | "fallback" = "live";

  try {
    const [uulfRes, chanRes] = await Promise.allSettled([
      fetch(UULF_RSS_URL, {
        cache: forceRefresh ? "no-store" : "force-cache",
        next: forceRefresh ? undefined : { revalidate: 300 },
        signal: AbortSignal.timeout(7000),
      }),
      fetch(CHANNEL_RSS_URL, {
        cache: forceRefresh ? "no-store" : "force-cache",
        next: forceRefresh ? undefined : { revalidate: 300 },
        signal: AbortSignal.timeout(7000),
      }),
    ]);

    const uulfXml =
      uulfRes.status === "fulfilled" && uulfRes.value.ok
        ? await uulfRes.value.text()
        : "";
    const chanXml =
      chanRes.status === "fulfilled" && chanRes.value.ok
        ? await chanRes.value.text()
        : "";

    const longUploads = uulfXml ? parseYouTubeAtom(uulfXml, 15) : [];
    const chanUploads = chanXml ? parseYouTubeAtom(chanXml, 15) : [];

    // Merge latest full-length uploads first, plus any mixed channel items without duplicates
    const seen = new Set<string>();
    const combined: LiveUpdateItem[] = [];
    for (const item of [...longUploads, ...chanUploads]) {
      const key = item.videoId ?? item.id;
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }
    liveYouTube = combined.slice(0, 16);
    if (liveYouTube.length === 0) {
      feedStatus = "fallback";
    }
  } catch {
    feedStatus = "fallback";
  }

  const liveShortsResult = await getLiveShorts(forceRefresh);
  const liveShorts: LiveUpdateItem[] = liveShortsResult.shorts.slice(0, 24).map((s) => ({
    id: `short-${s.videoId}`,
    videoId: s.videoId,
    title: s.title,
    publishedAt: s.publishedAt ?? new Date().toISOString(),
    url: s.youtubeUrl,
    thumbnailUrl: s.thumbnailPortrait,
    sourceName: "@hearts2hearts.official · Shorts",
    sourceKind: "Official Live Feed",
    category: "Shorts",
    viewCountText: s.viewCountText,
    summary:
      s.members.length > 0
        ? `Featuring ${s.members.join(", ")} · Official YouTube Short.`
        : "Official Hearts2Hearts YouTube Short.",
  }));

  if (liveShortsResult.source === "live") {
    feedStatus = "live";
  }

  return NextResponse.json(
    {
      fetchedAt: new Date().toISOString(),
      feedStatus,
      liveItems: liveYouTube,
      liveShorts,
      archiveItems: VERIFIED_ARCHIVE_UPDATES,
      note: "Synced live from @hearts2hearts.official YouTube uploads & Shorts feeds (refreshed every 5 minutes or manually via Refresh).",
    },
    {
      headers: {
        "Cache-Control": forceRefresh
          ? "no-store"
          : "public, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
