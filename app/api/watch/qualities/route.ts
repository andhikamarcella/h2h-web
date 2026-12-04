import { NextResponse } from "next/server";
import { getYouTubeVideoQualities } from "@/lib/watch/qualities-server";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const videoId = searchParams.get("videoId")?.trim() ?? "";

  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
    return NextResponse.json({ videoId, qualities: [] }, { status: 400 });
  }

  try {
    const qualities = await getYouTubeVideoQualities(videoId);
    return NextResponse.json(
      { videoId, qualities },
      {
        headers: {
          "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
        },
      },
    );
  } catch {
    return NextResponse.json({ videoId, qualities: [] }, { status: 200 });
  }
}
