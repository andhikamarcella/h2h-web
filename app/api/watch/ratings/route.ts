import { NextResponse } from "next/server";
import {
  getRatingsSnapshot,
  recordGlobalRating,
  validateRatingTargetKey,
  validateRatingValue,
  validateVoterId,
} from "@/lib/watch/ratings-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const voterId = searchParams.get("voterId");
    const snapshot = await getRatingsSnapshot(voterId);
    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load global ratings database." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      targetKey?: unknown;
      rating?: unknown;
      voterId?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    if (!validateRatingTargetKey(body.targetKey)) {
      return NextResponse.json({ error: "Invalid targetKey." }, { status: 400 });
    }
    if (!validateRatingValue(body.rating)) {
      return NextResponse.json({ error: "Invalid rating value." }, { status: 400 });
    }
    if (!validateVoterId(body.voterId)) {
      return NextResponse.json({ error: "Invalid voterId." }, { status: 400 });
    }

    const result = await recordGlobalRating(
      body.targetKey,
      body.rating,
      body.voterId,
    );

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save rating to global database." },
      { status: 500 },
    );
  }
}
