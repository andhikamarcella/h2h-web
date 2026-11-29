import { NextResponse } from "next/server";
import { getEnrichedWatchCatalog } from "@/lib/watch/youtube-server";

export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET() {
  try {
    const data = await getEnrichedWatchCatalog();
    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  } catch {
    return NextResponse.json(
      { source: "official-rss+manifest", episodesById: {} },
      { status: 200 }
    );
  }
}
