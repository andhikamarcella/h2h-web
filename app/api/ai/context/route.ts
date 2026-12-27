import { NextResponse } from "next/server";
import { getRealtimeKoreaSnapshot } from "@/lib/gemini/realtime-context";

export const runtime = "nodejs";

export async function GET() {
  const snapshot = await getRealtimeKoreaSnapshot();
  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=180",
    },
  });
}
