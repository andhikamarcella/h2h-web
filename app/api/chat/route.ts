import { NextRequest } from "next/server";
import { createGeminiClient } from "@/lib/gemini/client";
import { checkRateLimit } from "@/lib/gemini/rate-limit";
import {
  getRealtimeKoreaSnapshot,
  shouldUseLiveWebSearch,
} from "@/lib/gemini/realtime-context";
import {
  ADULT_COMPANION_IDS,
  buildSystemInstruction,
  type AuTrope,
  type ChatMode,
  type PetNameOption,
  type RomanticVibe,
  type TypingStyle,
} from "@/lib/knowledge/h2h-knowledge";
import { MEMBERS } from "@/lib/data/members";
import { LANGUAGE_OPTIONS, type SupportedLang } from "@/lib/data/i18n";

export const runtime = "nodejs";
export const maxDuration = 60;

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

const VALID_COMPANIONS = new Set(["assistant", ...MEMBERS.map((m) => m.id)]);
const VALID_LANGS = new Set(LANGUAGE_OPTIONS.map((l) => l.code));

const FIRST_TOKEN_TIMEOUT_MS = 5500;
const SEARCH_FIRST_TOKEN_TIMEOUT_MS = 10000;

function isRetryableGeminiError(err: unknown): boolean {
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("504") ||
    msg.includes("429") ||
    msg.includes("timeout") ||
    msg.includes("timed out") ||
    msg.includes("high demand") ||
    msg.includes("unavailable") ||
    msg.includes("overloaded") ||
    msg.includes("resource_exhausted") ||
    msg.includes("rate limit") ||
    msg.includes("temporarily")
  );
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

export async function POST(req: NextRequest) {
  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const clientIp = forwardedFor || "anonymous";
  const rate = checkRateLimit(clientIp);
  if (!rate.allowed) {
    return Response.json(
      { error: `Too many requests. Please wait ${rate.retryAfterSec}s before sending another message.` },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec) } }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const raw = body as {
    companionId?: unknown;
    language?: unknown;
    messages?: unknown;
    mode?: unknown;
    typingStyle?: unknown;
    auTrope?: unknown;
    romanticVibe?: unknown;
    petName?: unknown;
    userLocalTime?: unknown;
    userTimezone?: unknown;
    userNickname?: unknown;
  };

  const companionId =
    typeof raw.companionId === "string" && VALID_COMPANIONS.has(raw.companionId)
      ? raw.companionId
      : "assistant";
  const language: SupportedLang =
    typeof raw.language === "string" && VALID_LANGS.has(raw.language as SupportedLang)
      ? (raw.language as SupportedLang)
      : "auto";
  const validModes = new Set<ChatMode>(["bestie", "date", "au"]);
  const validStyles = new Set<TypingStyle>(["santai", "manis", "kocak"]);
  const validTropes = new Set<AuTrope>([
    "cafe",
    "kampus",
    "tetangga",
    "roadtrip",
    "misteri",
    "timeloop",
  ]);
  const rawMode: ChatMode =
    typeof raw.mode === "string" && validModes.has(raw.mode as ChatMode)
      ? (raw.mode as ChatMode)
      : "bestie";
  // Server-side safety clamp: virtual date mode strictly for 18+ adult fictional companions
  const mode: ChatMode =
    rawMode === "date" && !ADULT_COMPANION_IDS.has(companionId) ? "bestie" : rawMode;
  const typingStyle: TypingStyle =
    typeof raw.typingStyle === "string" && validStyles.has(raw.typingStyle as TypingStyle)
      ? (raw.typingStyle as TypingStyle)
      : "santai";
  const auTrope: AuTrope =
    typeof raw.auTrope === "string" && validTropes.has(raw.auTrope as AuTrope)
      ? (raw.auTrope as AuTrope)
      : "cafe";
  const validRomanticVibes = new Set<RomanticVibe>([
    "cozy",
    "latenight",
    "sunset",
    "rainy",
    "clingy",
  ]);
  const validPetNames = new Set<PetNameOption>(["kamu", "sayang", "bub", "bae"]);
  const romanticVibe: RomanticVibe =
    typeof raw.romanticVibe === "string" &&
    validRomanticVibes.has(raw.romanticVibe as RomanticVibe)
      ? (raw.romanticVibe as RomanticVibe)
      : "cozy";
  const petName: PetNameOption =
    typeof raw.petName === "string" && validPetNames.has(raw.petName as PetNameOption)
      ? (raw.petName as PetNameOption)
      : "sayang";

  if (!Array.isArray(raw.messages) || raw.messages.length === 0) {
    return Response.json({ error: "Messages array is required." }, { status: 400 });
  }

  const sanitizedMessages: IncomingMessage[] = raw.messages
    .slice(-12)
    .filter(
      (m): m is IncomingMessage =>
        typeof m === "object" &&
        m !== null &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, 2000),
    }));

  if (sanitizedMessages.length === 0 || sanitizedMessages[sanitizedMessages.length - 1].role !== "user") {
    return Response.json({ error: "The latest message must be from the user." }, { status: 400 });
  }

  const totalChars = sanitizedMessages.reduce((acc, m) => acc + m.content.length, 0);
  if (totalChars > 16000) {
    return Response.json({ error: "Conversation payload exceeds maximum size limit." }, { status: 413 });
  }

  const gemini = createGeminiClient();
  if (!gemini) {
    return Response.json(
      {
        code: "MISSING_API_KEY",
        error:
          "GEMINI_API_KEY is not configured on the server yet. Add GEMINI_API_KEY to .env.local (local) or Vercel Project Environment Variables to activate live streaming AI responses.",
      },
      { status: 503 }
    );
  }

  const userLocalTime =
    typeof raw.userLocalTime === "string" ? raw.userLocalTime.trim().slice(0, 48) : undefined;
  const userTimezone =
    typeof raw.userTimezone === "string" ? raw.userTimezone.trim().slice(0, 64) : undefined;
  const userNickname =
    typeof raw.userNickname === "string" ? raw.userNickname.trim().slice(0, 32) : undefined;

  const realtime = await getRealtimeKoreaSnapshot();
  const systemInstruction = buildSystemInstruction(companionId, language, {
    mode,
    typingStyle,
    auTrope,
    romanticVibe,
    petName,
    realtime,
    userLocalTime,
    userTimezone,
    userNickname,
  });
  const historyTranscript =
    sanitizedMessages.length > 1
      ? sanitizedMessages
          .slice(0, -1)
          .map((m) => `${m.role === "user" ? "Fan" : "Companion"}: ${m.content}`)
          .join("\n\n")
      : "";
  const latestUserMessage = sanitizedMessages[sanitizedMessages.length - 1].content;
  const useGoogleSearch =
    companionId === "assistant" || shouldUseLiveWebSearch(latestUserMessage);
  const promptInput = historyTranscript
    ? `Previous conversation:\n${historyTranscript}\n\nLatest user message:\n${latestUserMessage}`
    : latestUserMessage;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (payload: Record<string, unknown>) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(payload)}\n\n`));
      };

      // Flush initial SSE bytes immediately so Vercel edge never emits 504 initial-byte timeout
      controller.enqueue(encoder.encode(": connected\n\n"));

      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          // Stream closed
        }
      }, 2500);

      let lastError: unknown = null;
      let streamedAnyText = false;

      try {
        for (let i = 0; i < gemini.modelChain.length; i++) {
          const candidateModel = gemini.modelChain[i];
          const attemptWithSearch = useGoogleSearch && i < 2;
          const timeoutMs = attemptWithSearch
            ? SEARCH_FIRST_TOKEN_TIMEOUT_MS
            : FIRST_TOKEN_TIMEOUT_MS;
          try {
            const aiStream = await withTimeout(
              gemini.ai.interactions.create({
                model: candidateModel,
                input: promptInput,
                system_instruction: systemInstruction,
                generation_config: { max_output_tokens: mode === "au" ? 1150 : 900 },
                ...(attemptWithSearch ? { tools: [{ type: "google_search" }] } : {}),
                store: false,
                stream: true,
              }),
              timeoutMs,
              candidateModel
            );

            const iterator = aiStream[Symbol.asyncIterator]();

            while (true) {
              const nextPromise = iterator.next();
              const step = streamedAnyText
                ? await nextPromise
                : await withTimeout(nextPromise, timeoutMs, `${candidateModel} first token`);

              if (step.done) break;
              const event = step.value;

              if (event.event_type === "step.delta" && event.delta?.type === "text" && event.delta.text) {
                streamedAnyText = true;
                sendEvent({ type: "delta", text: event.delta.text });
              } else if (event.event_type === "interaction.completed") {
                sendEvent({ type: "done", model: candidateModel });
              }
            }

            if (streamedAnyText) {
              return;
            }
          } catch (err) {
            lastError = err;
            if (!streamedAnyText && (attemptWithSearch || isRetryableGeminiError(err)) && i < gemini.modelChain.length - 1) {
              continue;
            }
            break;
          }
        }

        const message =
          lastError instanceof Error
            ? lastError.message
            : "Gemini service is temporarily busy. Please try again in a moment.";
        sendEvent({ type: "error", error: message });
      } finally {
        clearInterval(heartbeat);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
