import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 900; // 15 minutes ISR/cache

export interface LiveUpdateItem {
  id: string;
  title: string;
  publishedAt: string;
  url: string;
  thumbnailUrl?: string;
  sourceName: string;
  sourceKind: "Official Live Feed" | "Official Milestone Archive";
  category: "YouTube" | "Music" | "Tour" | "Award" | "Merchandise";
  summary: string;
}

const YOUTUBE_CHANNEL_ID = "UC7Q3HUnJA3nvjZR2JeMn2Cw";
const YOUTUBE_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

const VERIFIED_ARCHIVE_UPDATES: LiveUpdateItem[] = [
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
  {
    id: "archive-mma-2026",
    title: "Melon Music Awards 2026 — TOP10, Global TOP10 & Global Impact Artist",
    publishedAt: "2026-11-20T12:00:00Z",
    url: "https://www.smentertainment.com/artist/hearts2hearts/",
    sourceName: "SM Entertainment",
    sourceKind: "Official Milestone Archive",
    category: "Award",
    summary: "Following their 9-trophy rookie sweep in 2025, Hearts2Hearts took home three major honors at MMA 2026.",
  },
  {
    id: "archive-hearts-2-house",
    title: "Inaugural Fanmeeting Tour 'HEARTS 2 HOUSE' (Seoul · NY · LA · Jakarta)",
    publishedAt: "2026-03-28T12:00:00Z",
    url: "https://weverse.io/hearts2hearts",
    sourceName: "Weverse / H2H Calendar",
    sourceKind: "Official Milestone Archive",
    category: "Tour",
    summary: "Hearts2Hearts greeted global S2U in Seoul, Brooklyn, Los Angeles, and Jakarta.",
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

function parseYouTubeAtom(xml: string): LiveUpdateItem[] {
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];
  return entries.slice(0, 8).map((entry) => {
    const videoId = extractTag(entry, "yt:videoId");
    const title = extractTag(entry, "title");
    const publishedAt = extractTag(entry, "published");
    const linkMatch = entry.match(/<link[^>]+href="([^"]+)"/i);
    const url = linkMatch?.[1] || (videoId ? `https://www.youtube.com/watch?v=${videoId}` : "https://www.youtube.com/@hearts2hearts.official");
    const thumbnailUrl = videoId ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : undefined;
    const isShort = url.includes("/shorts/");

    return {
      id: `yt-${videoId || Math.random().toString(36).slice(2)}`,
      title: title || "Official Hearts2Hearts Upload",
      publishedAt: publishedAt || new Date().toISOString(),
      url,
      thumbnailUrl,
      sourceName: "@hearts2hearts.official (YouTube RSS)",
      sourceKind: "Official Live Feed",
      category: "YouTube",
      summary: isShort
        ? "Official Hearts2Hearts YouTube Short from @hearts2hearts.official."
        : "Official video upload from Hearts2Hearts' YouTube channel.",
    };
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const forceRefresh = searchParams.get("refresh") === "1";

  let liveYouTube: LiveUpdateItem[] = [];
  let feedStatus: "live" | "fallback" = "live";

  try {
    const res = await fetch(YOUTUBE_RSS_URL, {
      cache: forceRefresh ? "no-store" : "force-cache",
      next: forceRefresh ? undefined : { revalidate: 900 },
      signal: AbortSignal.timeout(7000),
    });

    if (res.ok) {
      const xml = await res.text();
      liveYouTube = parseYouTubeAtom(xml);
      if (liveYouTube.length === 0) {
        feedStatus = "fallback";
      }
    } else {
      feedStatus = "fallback";
    }
  } catch {
    feedStatus = "fallback";
  }

  return NextResponse.json(
    {
      fetchedAt: new Date().toISOString(),
      feedStatus,
      liveItems: liveYouTube,
      archiveItems: VERIFIED_ARCHIVE_UPDATES,
      note: "Instagram, TikTok, X, and Weverse do not offer unrestricted public unauthenticated feed APIs; direct official links and supported media embeds are provided.",
    },
    {
      headers: {
        "Cache-Control": forceRefresh ? "no-store" : "public, s-maxage=900, stale-while-revalidate=1800",
      },
    }
  );
}
