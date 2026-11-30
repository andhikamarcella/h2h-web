import { NextResponse } from "next/server";
import { INITIAL_WATCH_SHORTS } from "@/lib/watch/catalog";
import { getEnrichedWatchCatalog } from "@/lib/watch/youtube-server";

export const runtime = "nodejs";
export const revalidate = 300; // Refresh live catalog every 5 minutes

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const forceRefresh = searchParams.get("refresh") === "1";

  try {
    const data = await getEnrichedWatchCatalog(forceRefresh);
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": forceRefresh
          ? "no-store"
          : "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch {
    return NextResponse.json(
      {
        fetchedAt: new Date().toISOString(),
        source: "official-rss+live",
        episodesById: {},
        newEpisodes: [],
        recentlyAddedIds: [],
        shorts: INITIAL_WATCH_SHORTS,
      },
      { status: 200 },
    );
  }
}
