import { NextResponse } from "next/server";
import {
  getReactionsSnapshot,
  toggleGlobalReaction,
  toggleGlobalShortLike,
  validateReactionKind,
  validateVideoId,
  validateVoterId,
} from "@/lib/watch/ratings-db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const voterId = searchParams.get("voterId");
    const snapshot = await getReactionsSnapshot(voterId);
    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load global reactions database." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => null)) as {
      type?: unknown;
      videoId?: unknown;
      kind?: unknown;
      voterId?: unknown;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }
    if (!validateVideoId(body.videoId)) {
      return NextResponse.json({ error: "Invalid videoId." }, { status: 400 });
    }
    if (!validateVoterId(body.voterId)) {
      return NextResponse.json({ error: "Invalid voterId." }, { status: 400 });
    }

    if (body.type === "short-like") {
      const result = await toggleGlobalShortLike(body.videoId, body.voterId);
      return NextResponse.json(result, {
        headers: { "Cache-Control": "no-store, max-age=0" },
      });
    }

    if (!validateReactionKind(body.kind)) {
      return NextResponse.json({ error: "Invalid reaction kind." }, { status: 400 });
    }

    const result = await toggleGlobalReaction(
      body.videoId,
      body.kind,
      body.voterId,
    );
    return NextResponse.json(result, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to save reaction to global database." },
      { status: 500 },
    );
  }
}
