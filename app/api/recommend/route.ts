import { Type } from "@google/genai";
import { createGeminiClient } from "@/lib/gemini/client";
import { checkRateLimit } from "@/lib/gemini/rate-limit";
import {
  buildSearchableIndex,
  getLocalFallbackRecommendations,
} from "@/lib/watch/search-index";

const PRESET_CACHE_TTL_MS = 4 * 60 * 60 * 1000;
const globalCache = globalThis as unknown as {
  __hfRecommendCache?: Map<string, { ts: number; data: { intro: string; picks: { id: string; reason: string }[]; source: string } }>;
};
const recommendCache = globalCache.__hfRecommendCache ?? new Map();
if (!globalCache.__hfRecommendCache) {
  globalCache.__hfRecommendCache = recommendCache;
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "anonymous";

    const rl = checkRateLimit(`recommend:${ip}`);
    if (!rl.allowed) {
      const body = (await req.json().catch(() => ({}))) as {
        prompt?: string;
        activeProfile?: string;
        watchedIds?: string[];
      };
      return Response.json({
        ...getLocalFallbackRecommendations(
          body.prompt || "",
          body.activeProfile,
          Array.isArray(body.watchedIds) ? body.watchedIds : [],
        ),
        source: "local",
      });
    }

    const body = (await req.json().catch(() => ({}))) as {
      prompt?: string;
      activeProfile?: string;
      watchedIds?: string[];
      preset?: boolean;
    };
    const prompt = String(body.prompt || "").trim().slice(0, 260);
    const activeProfile = String(body.activeProfile || "Guest").slice(0, 32);
    const watchedIds = Array.isArray(body.watchedIds)
      ? body.watchedIds.filter((x): x is string => typeof x === "string").slice(-30)
      : [];

    if (!prompt) {
      return Response.json(
        { error: "Prompt is required." },
        { status: 400 },
      );
    }

    const cacheKey = `${activeProfile.toLowerCase()}::${prompt.toLowerCase()}`;
    if (body.preset) {
      const cached = recommendCache.get(cacheKey);
      if (cached && Date.now() - cached.ts < PRESET_CACHE_TTL_MS) {
        return Response.json(cached.data);
      }
    }

    const catalog = buildSearchableIndex();
    const validIds = new Set(catalog.map((v) => v.id));

    const client = createGeminiClient();
    if (!client) {
      return Response.json({
        ...getLocalFallbackRecommendations(prompt, activeProfile, watchedIds),
        source: "local",
      });
    }

    const compactCatalog = catalog
      .slice(0, 240)
      .map(
        (v) =>
          `${v.id}|${v.title.slice(0, 72)}|${Math.round(v.durationSec / 60)}m|sub:${v.subs.join(",")}|mem:${v.members.slice(0, 4).join(",")}|v:${v.vibes.join(",")}`,
      )
      .join("\n");

    const modelToUse = client.modelChain.includes("gemini-3.5-flash-lite")
      ? "gemini-3.5-flash-lite"
      : client.model;

    const response = await client.ai.models.generateContent({
      model: modelToUse,
      contents: `Profil aktif: ${activeProfile}
Sudah ditonton (hindari jika bisa): ${watchedIds.join(", ") || "belum ada"}
Permintaan S2U: "${prompt}"`,
      config: {
        systemInstruction: `Kamu adalah kurator video Heartflix untuk fans Hearts2Hearts (S2U).
Pilih 3 sampai 4 video TERBAIK dari katalog di bawah ini.
ATURAN:
- Wajib hanya memilih ID persis dari katalog.
- Bahasa Indonesia santai, hangat, dan ringkas.
- Jika user minta "temenin makan", utamakan durasi 15-35m & vibe mukbang/chill/chaos.

KATALOG:
${compactCatalog}`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            intro: { type: Type.STRING },
            picks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ["id", "reason"],
              },
            },
          },
          required: ["intro", "picks"],
        },
      },
    });

    const parsed = JSON.parse(response.text ?? "{}") as {
      intro?: string;
      picks?: { id: string; reason: string }[];
    };

    const picks = (parsed.picks ?? []).filter((p) => p && validIds.has(p.id)).slice(0, 4);

    if (picks.length === 0) {
      return Response.json({
        ...getLocalFallbackRecommendations(prompt, activeProfile, watchedIds),
        source: "local",
      });
    }

    const result = {
      intro: parsed.intro || "Ini rekomendasi pilihan buat kamu!",
      picks,
      source: "gemini",
    };

    if (body.preset) {
      recommendCache.set(cacheKey, { ts: Date.now(), data: result });
    }

    return Response.json(result);
  } catch {
    return Response.json({
      ...getLocalFallbackRecommendations("", undefined, []),
      source: "local",
    });
  }
}
