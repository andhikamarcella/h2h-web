import { NextResponse } from "next/server";
import { getRealVideoHighlights } from "@/lib/watch/highlights-server";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId")?.trim() ?? "";

  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return NextResponse.json({ videoId, moments: [] }, { status: 400 });
  }

  try {
    const moments = await getRealVideoHighlights(videoId);
    return NextResponse.json(
      { videoId, moments },
      {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
        },
      },
    );
  } catch {
    return NextResponse.json({ videoId, moments: [] }, { status: 200 });
  }
}
