"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Bot,
  Check,
  Copy,
  Globe,
  Heart,
  Lock,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  Trash2,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { MEMBERS } from "@/lib/data/members";
import { LANGUAGE_OPTIONS, type SupportedLang } from "@/lib/data/i18n";
import type { RealtimeKoreaSnapshot } from "@/lib/gemini/realtime-context";
import {
  ADULT_COMPANION_IDS,
  type AuTrope,
  type ChatMode,
  type TypingStyle,
} from "@/lib/knowledge/h2h-knowledge";
import { useAppState } from "@/components/providers/AppStateProvider";
import { H2HLogo } from "@/components/brand/H2HLogo";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface SavedAuStory {
  id: string;
  companionName: string;
  trope: AuTrope;
  content: string;
  savedAt: number;
}

const DEFAULT_STARTERS = [
  "Tell me something about Hearts2Hearts!",
  "What is your favorite H2H song?",
  "Can you tell me about the latest comeback?",
  "Let's talk about Lemon Tang!",
  "Tell me about the members!",
];

const DATE_STARTERS_ID = [
  "Udah makan belum? Lagi ngapain nih?",
  "Andai sore ini kita jalan berdua, mau ke mana?",
  "Lagi capek banget hari ini, semangatin dong hehe",
  "Temenin aku ngopi sambil ngobrol santai yuk",
];

const DATE_STARTERS_EN = [
  "Have you eaten yet? What are you up to?",
  "If we went on a cozy walk this evening, where should we go?",
  "Had a tiring day, cheer me up?",
  "Keep me company for a coffee chat!",
];

const AU_STARTERS_ID: Record<AuTrope, string> = {
  cafe: "Mulai AU Cafe Barista pas hujan sore, aku baru masuk kedai kamu",
  kampus: "Mulai AU Kampus, kita sekelompok tugas tapi ketiduran di perpus",
  tetangga: "Mulai AU Tetangga Sebelah, malem ini mati lampu di lorong kosan",
  roadtrip: "Mulai AU Roadtrip, mobil kita nyasar ke pantai pas matahari terbenam",
  misteri: "Mulai AU Misteri, kita nemu surat misterius di loker klub",
  timeloop: "Mulai AU Time-Loop, jam 17:00 hari ini terus keulang dan cuma kita yang sadar",
};

const AU_TROPES: { id: AuTrope; label: string; emoji: string }[] = [
  { id: "cafe", label: "Cafe Barista", emoji: "☕" },
  { id: "kampus", label: "Kampus", emoji: "🎒" },
  { id: "tetangga", label: "Tetangga", emoji: "🏠" },
  { id: "roadtrip", label: "Roadtrip", emoji: "🚗" },
  { id: "misteri", label: "Misteri", emoji: "🔎" },
  { id: "timeloop", label: "Time-Loop", emoji: "⏳" },
];

const TYPING_STYLES: { id: TypingStyle; labelId: string; labelEn: string }[] = [
  { id: "santai", labelId: "Santai", labelEn: "Casual" },
  { id: "manis", labelId: "Manis", labelEn: "Sweet" },
  { id: "kocak", labelId: "Kocak", labelEn: "Playful" },
];

const CHAT_STORAGE_PREFIX = "h2h-ai-history-v2-";
const SAVED_AU_STORAGE_KEY = "h2h-ai-saved-au-v1";
const NICKNAME_STORAGE_KEY = "h2h-ai-nickname-v1";

function cleanTextForSpeech(raw: string): string {
  return raw
    .replace(/\[([ABC])\]\s+[^\n]+/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_`~#>]/g, " ")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function guessSpeechLang(text: string, preferred: SupportedLang): string {
  if (/[가-힣]/.test(text)) return "ko-KR";
  if (/[ぁ-んァ-ン]/.test(text)) return "ja-JP";
  if (preferred === "ko") return "ko-KR";
  if (preferred === "en") return "en-US";
  if (preferred === "ja") return "ja-JP";
  if (preferred === "id") return "id-ID";
  return /\b(aku|kamu|banget|nih|yuk|udah|lagi|dong|sih|wkwk|hehe)\b/i.test(text)
    ? "id-ID"
    : "en-US";
}

function extractAuChoices(text: string): { body: string; choices: { key: string; label: string }[] } {
  const lines = text.split("\n");
  const choices: { key: string; label: string }[] = [];
  const bodyLines: string[] = [];
  for (const line of lines) {
    const m = line.trim().match(/^\[([ABC])\]\s+(.+)$/);
    if (m) {
      choices.push({ key: m[1], label: m[2].trim() });
    } else {
      bodyLines.push(line);
    }
  }
  return {
    body: bodyLines.join("\n").trim(),
    choices: choices.length >= 2 ? choices : [],
  };
}

function makeMessageId(prefix: string, seq: number): string {
  return `${prefix}-${seq}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AIChatStudio() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language, setLanguage, resolvedLanguage, t } = useAppState();
  const isId = resolvedLanguage === "id";

  const rawParam = searchParams.get("companion");
  const companionId =
    rawParam && (rawParam === "assistant" || MEMBERS.some((m) => m.id === rawParam))
      ? rawParam
      : "assistant";

  const isAdultCompanion = ADULT_COMPANION_IDS.has(companionId);
  const [chatMode, setChatMode] = useState<ChatMode>("bestie");
  const [typingStyle, setTypingStyle] = useState<TypingStyle>("santai");
  const [auTrope, setAuTrope] = useState<AuTrope>("cafe");
  const [savedStories, setSavedStories] = useState<SavedAuStory[]>([]);
  const [showSavedAu, setShowSavedAu] = useState(false);
  const [nickname, setNickname] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [realtimeCtx, setRealtimeCtx] = useState<RealtimeKoreaSnapshot | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const effectiveMode: ChatMode =
    companionId === "assistant"
      ? "bestie"
      : chatMode === "date" && !isAdultCompanion
        ? "bestie"
        : chatMode;

  const storageKey = `${CHAT_STORAGE_PREFIX}${companionId}-${effectiveMode}`;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);
  const mobileSwitcherRef = useRef<HTMLDivElement>(null);
  const activeMobilePillRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const container = mobileSwitcherRef.current;
    const pill = activeMobilePillRef.current;
    if (!container || !pill) return;
    const targetLeft = pill.offsetLeft - container.clientWidth / 2 + pill.clientWidth / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
  }, [companionId]);

  const activeMember = useMemo(
    () => MEMBERS.find((m) => m.id === companionId),
    [companionId]
  );

  useEffect(() => {
    const tId = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(SAVED_AU_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as SavedAuStory[];
          if (Array.isArray(parsed)) setSavedStories(parsed);
        }
        const savedNick = window.localStorage.getItem(NICKNAME_STORAGE_KEY);
        if (savedNick) setNickname(savedNick);
      } catch {
        // ignore
      }
    }, 0);
    return () => window.clearTimeout(tId);
  }, []);

  // Live Seoul KST clock, weather & latest H2H feed sync
  useEffect(() => {
    let cancelled = false;
    const pull = () => {
      void fetch("/api/ai/context")
        .then((r) => (r.ok ? r.json() : null))
        .then((data: RealtimeKoreaSnapshot | null) => {
          if (!cancelled && data) setRealtimeCtx(data);
        })
        .catch(() => {});
    };
    pull();
    const interval = window.setInterval(pull, 60_000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  const stopSpeaking = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  };

  const speakMessage = (msgId: string, rawText: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speakingId === msgId) {
      stopSpeaking();
      return;
    }
    const clean = cleanTextForSpeech(rawText);
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    const targetLang = guessSpeechLang(clean, language);
    utter.lang = targetLang;
    utter.rate = 1.03;
    utter.pitch = 1.08;
    const voices = window.speechSynthesis.getVoices();
    const prefix = targetLang.slice(0, 2).toLowerCase();
    const preferredVoice =
      voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith(prefix) &&
          /google|natural|female|gadis|damayanti|yuna|sora|aria|jenny/i.test(v.name),
      ) ?? voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (preferredVoice) utter.voice = preferredVoice;
    utter.onend = () => setSpeakingId((cur) => (cur === msgId ? null : cur));
    utter.onerror = () => setSpeakingId((cur) => (cur === msgId ? null : cur));
    setSpeakingId(msgId);
    window.speechSynthesis.speak(utter);
  };

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const SpeechRec =
      (window as unknown as {
        SpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          continuous: boolean;
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          onerror: (() => void) | null;
          onend: (() => void) | null;
          start: () => void;
          stop: () => void;
        };
        webkitSpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          continuous: boolean;
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          onerror: (() => void) | null;
          onend: (() => void) | null;
          start: () => void;
          stop: () => void;
        };
      }).SpeechRecognition ??
      (window as unknown as {
        webkitSpeechRecognition?: new () => {
          lang: string;
          interimResults: boolean;
          continuous: boolean;
          onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          onerror: (() => void) | null;
          onend: (() => void) | null;
          start: () => void;
          stop: () => void;
        };
      }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setErrorMsg(
        isId
          ? "Browser ini belum mendukung input suara (mikrofon). Coba pakai Chrome/Edge."
          : "Voice microphone input is not supported in this browser. Try Chrome/Edge.",
      );
      return;
    }

    const rec = new SpeechRec();
    rec.lang = language === "ko" ? "ko-KR" : language === "en" ? "en-US" : "id-ID";
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const saveAuScene = (content: string) => {
    seqRef.current += 1;
    const now = new Date().getTime();
    const entry: SavedAuStory = {
      id: makeMessageId("au", seqRef.current),
      companionName: activeMember?.name ?? "H2H",
      trope: auTrope,
      content,
      savedAt: now,
    };
    setSavedStories((prev) => {
      const next = [entry, ...prev].slice(0, 20);
      try {
        window.localStorage.setItem(SAVED_AU_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const companionMeta = useMemo(() => {
    if (!activeMember) {
      return {
        id: "assistant",
        title: t.ai.assistantTitle,
        subtitle: t.ai.assistantSub,
        emoji: null as string | null,
        portraitUrl: null as string | null,
        accentHex: "#38BDF8",
        accentGradient: "from-sky-200 via-cyan-100 to-yellow-100",
        greeting:
          "Welcome to the H2H Universe Knowledge Assistant! Ask me anything about Hearts2Hearts—our 8 members, discography from 'The Chase' to 'Lemon Tang' and 'ICONIC HEART', tour dates, or official SMTOWN links!",
        starters: DEFAULT_STARTERS,
        isFictionalRoleplay: false,
      };
    }

    const modeGreeting =
      effectiveMode === "date"
        ? isId
          ? `haii kamu akhirnya dateng juga ${activeMember.emoji}\nhari ini gimana, capek ga? cerita sini yuk, aku temenin`
          : `hey you're finally here ${activeMember.emoji}\nhow was your day? come tell me everything`
        : effectiveMode === "au"
          ? isId
            ? `oke sip, siap bikin cerita AU bareng ${activeMember.name} ${activeMember.emoji}!\npilih trope di atas terus pencet starter biar langsung mulai ya`
            : `ready to write an interactive AU thread with ${activeMember.name} ${activeMember.emoji}!\npick a trope above and hit a starter to begin`
          : activeMember.aiCompanion.greeting;

    const modeStarters =
      effectiveMode === "date"
        ? isId
          ? DATE_STARTERS_ID
          : DATE_STARTERS_EN
        : effectiveMode === "au"
          ? [AU_STARTERS_ID[auTrope], isId ? "Bikin plot twist kocak!" : "Add a funny plot twist!"]
          : [...activeMember.aiCompanion.starterPrompts, "Ngobrol santai soal Lemon Tang yuk!"];

    return {
      id: activeMember.id,
      title: activeMember.aiCompanion.title,
      subtitle: `${activeMember.name} (${activeMember.koreanName}) · ${activeMember.aiCompanion.tagline}`,
      emoji: activeMember.emoji,
      accentHex: activeMember.accentHex,
      accentGradient: activeMember.gradientClass,
      portraitUrl: `/images/heartsflix/member-${activeMember.id}.webp`,
      greeting: modeGreeting,
      starters: modeStarters,
      isFictionalRoleplay: true,
    };
  }, [activeMember, effectiveMode, isId, auTrope, t.ai.assistantSub, t.ai.assistantTitle]);

  const selectCompanion = (nextId: string) => {
    if (streaming) return;
    router.replace(nextId === "assistant" ? "/ai" : `/ai?companion=${nextId}`, { scroll: false });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setErrorMsg(null);
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved) as ChatMessage[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
            return;
          }
        }
      } catch {
        // Ignore storage error
      }
      setMessages([
        {
          id: `greeting-${storageKey}`,
          role: "assistant",
          content: companionMeta.greeting,
        },
      ]);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [storageKey, companionMeta.greeting]);

  useEffect(() => {
    if (messages.length === 0) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage quota
    }
  }, [messages, storageKey]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, streaming]);

  const sendMessage = async (textToSend?: string, replaceFromHistory?: ChatMessage[]) => {
    const cleanText = (textToSend ?? input).trim();
    if (!cleanText || streaming) return;

    setErrorMsg(null);
    if (!textToSend) setInput("");

    const baseHistory = replaceFromHistory ?? messages;
    seqRef.current += 1;
    const userMsg: ChatMessage = {
      id: makeMessageId("user", seqRef.current),
      role: "user",
      content: cleanText,
    };
    seqRef.current += 1;
    const assistantMsgId = makeMessageId("ai", seqRef.current);
    const placeholderAi: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
    };

    const nextHistory = [...baseHistory, userMsg];
    setMessages([...nextHistory, placeholderAi]);
    setStreaming(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => !m.id.startsWith("greeting-"))
        .map((m) => ({ role: m.role, content: m.content }));

      const localTimeStr = new Intl.DateTimeFormat("id-ID", {
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      const userTz = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companionId,
          language,
          mode: effectiveMode,
          typingStyle,
          auTrope,
          userLocalTime: localTimeStr,
          userTimezone: userTz,
          userNickname: nickname.trim() || undefined,
          messages: apiMessages,
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error || `Request failed with status ${res.status}`);
      }

      const reader = res.body?.getReader();
      if (!reader) {
        throw new Error("Streaming reader is unavailable.");
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let receivedAny = false;
      let fullReply = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n\n");
        buffer = lines.pop() ?? "";

        for (const chunk of lines) {
          const dataLine = chunk.split("\n").find((l) => l.startsWith("data: "));
          if (!dataLine) continue;

          try {
            const parsed = JSON.parse(dataLine.slice(6)) as {
              type: "delta" | "done" | "error";
              text?: string;
              error?: string;
            };
            if (parsed.type === "delta" && parsed.text) {
              const deltaText = parsed.text;
              receivedAny = true;
              fullReply += deltaText;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, content: m.content + deltaText } : m
                )
              );
            } else if (parsed.type === "error") {
              throw new Error(parsed.error || "Gemini stream returned an error.");
            }
          } catch (innerErr) {
            if (innerErr instanceof SyntaxError) continue;
            throw innerErr;
          }
        }
      }

      if (receivedAny && autoSpeak && fullReply.trim()) {
        speakMessage(assistantMsgId, fullReply);
      }

      if (!receivedAny) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, content: "I couldn't generate a response right now. Please try again!" }
              : m
          )
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unable to connect to Gemini AI.";
      setErrorMsg(msg);
      setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId));
    } finally {
      setStreaming(false);
    }
  };

  const handleClearChat = () => {
    seqRef.current += 1;
    const reset: ChatMessage[] = [
      {
        id: makeMessageId(`greeting-${companionId}`, seqRef.current),
        role: "assistant",
        content: companionMeta.greeting,
      },
    ];
    setMessages(reset);
    setErrorMsg(null);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(reset));
    } catch {
      // Ignore
    }
  };

  const handleRegenerate = () => {
    if (streaming) return;
    const lastUserIdx = [...messages].reverse().findIndex((m) => m.role === "user");
    if (lastUserIdx === -1) return;
    const actualUserIdx = messages.length - 1 - lastUserIdx;
    const lastUserText = messages[actualUserIdx].content;
    const truncated = messages.slice(0, actualUserIdx);
    void sendMessage(lastUserText, truncated);
  };

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="grid w-full max-w-full min-w-0 gap-4 lg:grid-cols-12 lg:gap-6">
      {/* Mobile & Tablet Compact Horizontal Companion Switcher */}
      <div className="glass-card w-full max-w-full min-w-0 overflow-hidden rounded-3xl p-3 lg:hidden">
        <p className="mb-2 px-1 text-[10px] font-extrabold tracking-widest text-sky-600 uppercase">
          {t.ai.selectTitle}
        </p>
        <div
          ref={mobileSwitcherRef}
          className="relative flex w-full min-w-0 gap-2 overflow-x-auto overscroll-x-contain pb-1"
        >
          <button
            ref={companionId === "assistant" ? activeMobilePillRef : undefined}
            type="button"
            onClick={() => selectCompanion("assistant")}
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              companionId === "assistant"
                ? "glossy-btn border-white text-white"
                : "border-white bg-white/85 text-[#162442]"
            }`}
          >
            <span className="flex h-5 items-center rounded-md bg-white px-1">
              <H2HLogo className="h-3.5 w-auto" />
            </span>
            {t.ai.assistantTitle}
          </button>
          {MEMBERS.map((member) => {
            const active = companionId === member.id;
            return (
              <button
                key={member.id}
                ref={active ? activeMobilePillRef : undefined}
                type="button"
                onClick={() => selectCompanion(member.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "glossy-pink-btn border-white text-white"
                    : "border-white bg-white/85 text-[#162442]"
                }`}
              >
                <span
                  className="relative h-6 w-6 overflow-hidden rounded-full border bg-white"
                  style={{ borderColor: member.accentHex }}
                >
                  <Image
                    src={`/images/heartsflix/member-${member.id}.webp`}
                    alt={member.name}
                    fill
                    unoptimized
                    sizes="24px"
                    className="object-cover object-top"
                  />
                </span>
                {member.name} {member.emoji}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Selector Panel */}
      <aside className="hidden space-y-4 lg:col-span-4 lg:block">
        <div className="glass-card rounded-[2rem] p-5">
          <p className="text-xs font-extrabold tracking-widest text-sky-600 uppercase">
            {t.ai.selectTitle}
          </p>

          {/* Knowledge Assistant Card with Official H2H Logo PNG */}
          <button
            type="button"
            onClick={() => selectCompanion("assistant")}
            className={`mt-3 flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition cursor-pointer ${
              companionId === "assistant"
                ? "glossy-btn border-white text-white shadow-md"
                : "border-white bg-white/85 text-[#162442] hover:bg-white"
            }`}
          >
            <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-2xl border border-sky-100 bg-white px-1.5 shadow-xs">
              <H2HLogo className="h-6 w-auto" />
            </div>
            <div className="min-w-0">
              <p className="font-display truncate text-sm font-bold">{t.ai.assistantTitle}</p>
              <p
                className={`truncate text-[11px] ${
                  companionId === "assistant" ? "text-sky-50" : "text-slate-600"
                }`}
              >
                {t.ai.assistantSub}
              </p>
            </div>
          </button>

          <p className="mt-5 mb-2 text-[11px] font-extrabold tracking-widest text-pink-600 uppercase">
            {t.ai.companionsLabel}
          </p>

          <div className="space-y-2">
            {MEMBERS.map((member) => {
              const active = companionId === member.id;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => selectCompanion(member.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition cursor-pointer ${
                    active
                      ? "glossy-pink-btn border-white text-white shadow-md"
                      : "border-white bg-white/75 text-[#162442] hover:bg-white"
                  }`}
                >
                  <div
                    className="relative h-10 w-10 shrink-0 rounded-xl border-2 bg-white p-0.5 shadow-xs"
                    style={{ borderColor: member.accentHex }}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[0.45rem]">
                      <Image
                        src={`/images/heartsflix/member-${member.id}.webp`}
                        alt={member.name}
                        fill
                        unoptimized
                        sizes="40px"
                        className="object-cover object-top"
                      />
                    </div>
                    <span
                      className="absolute -right-1.5 -bottom-1.5 flex h-4 w-4 items-center justify-center rounded-full border bg-white text-[9px] shadow-xs"
                      style={{ borderColor: member.accentHex }}
                    >
                      {member.emoji}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display truncate text-sm font-bold">
                      {member.aiCompanion.title}
                    </p>
                    <p
                      className={`truncate text-[10px] font-semibold ${
                        active ? "text-pink-50" : "text-slate-500"
                      }`}
                    >
                      {member.koreanName} · {member.mbti}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Chat Panel */}
      <section className="glass-card flex h-[68dvh] min-h-[460px] max-h-[760px] w-full max-w-full min-w-0 flex-col overflow-hidden rounded-[1.75rem] sm:h-[calc(100dvh-13rem)] sm:rounded-[2.25rem] lg:col-span-8">
        {/* Chat Header */}
        <div
          className={`w-full min-w-0 border-b border-white/90 bg-gradient-to-r ${companionMeta.accentGradient} p-3.5 sm:p-5`}
        >
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <div className="flex min-w-0 items-center gap-3">
              {companionMeta.portraitUrl ? (
                <div
                  className="relative h-12 w-12 shrink-0 rounded-2xl border-2 bg-white p-0.5 shadow"
                  style={{ borderColor: companionMeta.accentHex }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[0.75rem]">
                    <Image
                      src={companionMeta.portraitUrl}
                      alt={companionMeta.title}
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover object-top"
                    />
                  </div>
                  <span
                    className="absolute -right-1.5 -bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full border bg-white text-[11px] shadow-xs"
                    style={{ borderColor: companionMeta.accentHex }}
                  >
                    {companionMeta.emoji}
                  </span>
                </div>
              ) : (
                <div className="flex h-12 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-white px-1.5 shadow">
                  <H2HLogo className="h-7 w-auto" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <h2 className="font-display whitespace-nowrap text-lg font-bold text-[#162442] sm:text-xl">
                    {companionMeta.title}
                  </h2>
                  <span className="glass-pill whitespace-nowrap rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-sky-700">
                    Gemini AI
                  </span>
                </div>
                <p className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-700 sm:truncate">
                  {companionMeta.subtitle}
                </p>
                {realtimeCtx && (
                  <p className="mt-1 inline-flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-slate-700">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/75 px-2 py-0.5 text-emerald-700">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      Seoul {realtimeCtx.kstTimeText} KST · {realtimeCtx.seoulWeather.tempC}°C{" "}
                      {isId ? realtimeCtx.seoulWeather.conditionId : realtimeCtx.seoulWeather.conditionEn}
                    </span>
                    <span className="rounded-full bg-white/65 px-2 py-0.5 text-sky-700">
                      {isId ? "Update Live" : "Live Sync"}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !autoSpeak;
                  setAutoSpeak(next);
                  if (!next) stopSpeaking();
                }}
                title={isId ? "Otomatis bacakan balasan AI dengan suara" : "Auto-speak AI replies"}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
                  autoSpeak
                    ? "bg-sky-600 text-white shadow-xs"
                    : "glass-pill text-slate-700 hover:bg-white"
                }`}
              >
                {autoSpeak ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
                <span>{isId ? (autoSpeak ? "Suara ON" : "Suara") : autoSpeak ? "Voice ON" : "Voice"}</span>
              </button>

              <label className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold text-[#162442]">
                <UserRound className="h-3 w-3 text-pink-500" />
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => {
                    const val = e.target.value.slice(0, 20);
                    setNickname(val);
                    try {
                      window.localStorage.setItem(NICKNAME_STORAGE_KEY, val);
                    } catch {
                      // ignore
                    }
                  }}
                  placeholder={isId ? "Namamu..." : "Your name..."}
                  aria-label="Your nickname"
                  className="w-20 bg-transparent text-[11px] outline-none placeholder:text-slate-400 sm:w-24"
                />
              </label>

              <label className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-bold text-[#162442]">
                <Globe className="h-3.5 w-3.5 text-sky-600" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as SupportedLang)}
                  aria-label="AI Chat Language"
                  className="bg-transparent outline-none cursor-pointer"
                >
                  {LANGUAGE_OPTIONS.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.flag} {l.native}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleClearChat}
                disabled={streaming}
                className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-white cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                {t.ai.clear}
              </button>
            </div>
          </div>

          {companionMeta.isFictionalRoleplay && (
            <div className="mt-3 space-y-2">
              {/* Mode Switcher: Bestie / Pacar Virtual (18+) / Cerita AU */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setChatMode("bestie")}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    effectiveMode === "bestie"
                      ? "bg-[#162442] text-white shadow-xs"
                      : "bg-white/75 text-slate-700 hover:bg-white"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {isId ? "Teman" : "Bestie"}
                </button>
                <button
                  type="button"
                  disabled={!isAdultCompanion}
                  onClick={() => isAdultCompanion && setChatMode("date")}
                  title={
                    !isAdultCompanion
                      ? isId
                        ? "Mode Pacar Virtual hanya untuk persona dewasa 18+."
                        : "Virtual Date mode is only for 18+ adult personas."
                      : undefined
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    !isAdultCompanion
                      ? "cursor-not-allowed bg-white/40 text-slate-400"
                      : effectiveMode === "date"
                        ? "cursor-pointer bg-rose-500 text-white shadow-xs"
                        : "cursor-pointer bg-white/75 text-rose-700 hover:bg-white"
                  }`}
                >
                  {isAdultCompanion ? <Heart className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                  {isId ? "Pacar Virtual" : "Virtual Date"}
                  {!isAdultCompanion && " (18+)"}
                </button>
                <button
                  type="button"
                  onClick={() => setChatMode("au")}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    effectiveMode === "au"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-white/75 text-indigo-700 hover:bg-white"
                  }`}
                >
                  <BookOpen className="h-3 w-3" />
                  {isId ? "Cerita AU" : "AU Story"}
                </button>

                {/* Typing Style Selector */}
                <div className="ml-auto flex items-center gap-1 rounded-full bg-white/60 p-0.5">
                  {TYPING_STYLES.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setTypingStyle(st.id)}
                      className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                        typingStyle === st.id
                          ? "bg-sky-500 text-white"
                          : "text-slate-600 hover:text-[#162442]"
                      }`}
                    >
                      {isId ? st.labelId : st.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* AU Trope Pills + Saved AU toggle */}
              {effectiveMode === "au" && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {AU_TROPES.map((tr) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => setAuTrope(tr.id)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition ${
                        auTrope === tr.id
                          ? "border-indigo-500 bg-indigo-50 text-indigo-800"
                          : "border-white bg-white/65 text-slate-600 hover:bg-white"
                      }`}
                    >
                      <span>{tr.emoji}</span>
                      {tr.label}
                    </button>
                  ))}
                  {savedStories.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowSavedAu((v) => !v)}
                      className="ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800"
                    >
                      <Bookmark className="h-3 w-3" />
                      {isId ? `Tersimpan (${savedStories.length})` : `Saved (${savedStories.length})`}
                    </button>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-amber-200/90 bg-amber-50/90 px-3 py-1.5 text-[10px] font-bold text-amber-900">
                {effectiveMode === "date"
                  ? isId
                    ? "Simulasi pacar virtual fiksi AI (100% SFW/manis, bukan member asli). Untuk karakter <18 (Ian & Ye-on) tetap mode Teman."
                    : "Fictional AI virtual-date simulation (wholesome SFW, not the real member). Minor personas stay in Bestie mode."
                  : t.ai.disclaimer}
              </div>
            </div>
          )}
        </div>

        {/* Saved AU Drawer */}
        {showSavedAu && savedStories.length > 0 && (
          <div className="max-h-44 overflow-y-auto border-b border-amber-200/80 bg-amber-50/90 p-3 text-xs">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-bold text-amber-900">
                {isId ? "Cerita AU Tersimpan" : "Saved AU Scenes"}
              </p>
              <button
                type="button"
                onClick={() => setShowSavedAu(false)}
                className="cursor-pointer text-[11px] font-bold text-amber-700 hover:underline"
              >
                {isId ? "Tutup" : "Close"}
              </button>
            </div>
            <div className="space-y-2">
              {savedStories.map((st) => (
                <div key={st.id} className="rounded-xl border border-amber-200 bg-white p-2.5">
                  <p className="text-[10px] font-bold text-indigo-600 uppercase">
                    {st.companionName} · {st.trope}
                  </p>
                  <p className="mt-0.5 line-clamp-3 whitespace-pre-line text-slate-700">
                    {st.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messages Feed */}
        <div
          ref={scrollRef}
          className="scrapbook-grid flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
        >
          {messages.map((msg, msgIdx) => {
            const isUser = msg.role === "user";
            const auParsed =
              !isUser && effectiveMode === "au" && msg.content
                ? extractAuChoices(msg.content)
                : { body: msg.content, choices: [] };
            const isLatestAi = !isUser && msgIdx === messages.length - 1;
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2.5 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {!isUser &&
                  (companionMeta.portraitUrl ? (
                    <div
                      className="relative h-8 w-8 shrink-0 rounded-full border-2 bg-white shadow-xs"
                      style={{ borderColor: companionMeta.accentHex }}
                    >
                      <div className="relative h-full w-full overflow-hidden rounded-full">
                        <Image
                          src={companionMeta.portraitUrl}
                          alt={companionMeta.title}
                          fill
                          unoptimized
                          sizes="32px"
                          className="object-cover object-top"
                        />
                      </div>
                      <span
                        className="absolute -right-1 -bottom-1 flex h-4 w-4 items-center justify-center rounded-full border bg-white text-[9px] shadow-xs"
                        style={{ borderColor: companionMeta.accentHex }}
                      >
                        {companionMeta.emoji}
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-white bg-white p-1 shadow-xs">
                      <H2HLogo className="h-4 w-auto" />
                    </div>
                  ))}

                <div
                  className={`group relative max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-relaxed shadow-sm sm:max-w-[78%] ${
                    isUser
                      ? "glossy-btn rounded-br-md text-white"
                      : "border border-white bg-white/92 text-[#162442] rounded-bl-md backdrop-blur-md"
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  ) : msg.content ? (
                    <>
                      <div className="prose prose-sm max-w-none prose-p:my-1.5 prose-ul:my-1.5 prose-a:text-sky-600 prose-a:font-semibold">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            a: ({ href, children }) => (
                              <a href={href} target="_blank" rel="noopener noreferrer">
                                {children}
                              </a>
                            ),
                          }}
                        >
                          {auParsed.body}
                        </ReactMarkdown>
                      </div>
                      {isLatestAi && !streaming && auParsed.choices.length > 0 && (
                        <div className="mt-3 flex flex-col gap-1.5 border-t border-slate-100 pt-2.5">
                          <p className="text-[10px] font-bold tracking-wider text-indigo-600 uppercase">
                            {isId ? "Pilih Lanjutan Cerita:" : "Choose Next Action:"}
                          </p>
                          {auParsed.choices.map((ch) => (
                            <button
                              key={ch.key}
                              type="button"
                              onClick={() => void sendMessage(`${ch.key}. ${ch.label}`)}
                              className="cursor-pointer rounded-xl border border-indigo-200 bg-indigo-50/80 px-3 py-1.5 text-left text-xs font-semibold text-indigo-900 transition hover:bg-indigo-100"
                            >
                              <span className="mr-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                                {ch.key}
                              </span>
                              {ch.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="flex items-center gap-1.5 py-1 text-xs font-semibold text-sky-600">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-sky-400" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-yellow-400 [animation-delay:120ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-pink-400 [animation-delay:240ms]" />
                      <span className="ml-1">{isId ? "lagi ngetik..." : t.ai.thinking}</span>
                    </div>
                  )}

                  {!isUser && msg.content && (
                    <div className="mt-2 flex items-center justify-end gap-2.5 border-t border-slate-100 pt-1.5 text-[11px] text-slate-400">
                      <button
                        type="button"
                        onClick={() => speakMessage(msg.id, auParsed.body)}
                        className={`inline-flex cursor-pointer items-center gap-1 ${
                          speakingId === msg.id ? "font-bold text-sky-600" : "hover:text-sky-600"
                        }`}
                      >
                        {speakingId === msg.id ? (
                          <>
                            <Square className="h-2.5 w-2.5 fill-sky-600" /> {isId ? "Stop" : "Stop"}
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-3 w-3" /> {isId ? "Dengar" : "Speak"}
                          </>
                        )}
                      </button>
                      {effectiveMode === "au" && !msg.id.startsWith("greeting-") && (
                        <button
                          type="button"
                          onClick={() => saveAuScene(auParsed.body)}
                          className="inline-flex cursor-pointer items-center gap-1 hover:text-amber-600"
                        >
                          <Bookmark className="h-3 w-3" /> {isId ? "Simpan AU" : "Save AU"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content)}
                        className="inline-flex items-center gap-1 hover:text-sky-600 cursor-pointer"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-500" /> {t.ai.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> {t.ai.copy}
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {errorMsg && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/95 p-4 text-xs text-rose-900 shadow-xs">
              <p className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-4 w-4 text-rose-600" />
                Gemini API Notice
              </p>
              <p className="mt-1 leading-relaxed">{errorMsg}</p>
            </div>
          )}
        </div>

        {/* Starter Prompts & Input */}
        <div className="w-full min-w-0 border-t border-white/90 bg-white/85 p-3 backdrop-blur-md sm:p-4">
          <div className="mb-2.5 flex w-full min-w-0 items-center justify-between gap-2 sm:mb-3">
            <div className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto overscroll-x-contain pb-1">
              {companionMeta.starters.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  disabled={streaming}
                  onClick={() => void sendMessage(starter)}
                  className="shrink-0 rounded-full border border-sky-100 bg-sky-50/90 px-3 py-1 text-[11px] font-bold text-sky-900 transition hover:bg-sky-100 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="mr-1 inline h-3 w-3 text-amber-500" />
                  {starter}
                </button>
              ))}
            </div>

            {messages.some((m) => m.role === "user") && (
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={streaming}
                title={t.ai.regenerate}
                className="glass-pill shrink-0 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold text-slate-700 hover:bg-white cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className="h-3 w-3 text-sky-500" /> {t.ai.regenerate}
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex w-full min-w-0 items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`${t.ai.placeholderPrefix} ${companionMeta.title}...`}
              maxLength={2000}
              disabled={streaming}
              className="min-w-0 flex-1 rounded-full border-2 border-white bg-sky-50/70 px-4 py-2.5 text-base text-[#162442] shadow-inner outline-none transition placeholder:text-slate-400 focus:border-sky-300 focus:bg-white sm:px-5 sm:py-3 sm:text-sm"
            />
            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={streaming}
              aria-label={listening ? "Stop voice input" : "Speak with microphone"}
              title={isId ? (listening ? "Berhenti dengar" : "Ngomong pakai mikrofon") : "Voice input"}
              className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition disabled:opacity-50 ${
                listening
                  ? "animate-pulse border-rose-400 bg-rose-500 text-white shadow"
                  : "border-white bg-sky-50 text-sky-700 hover:bg-sky-100"
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <button
              type="submit"
              disabled={streaming || !input.trim()}
              aria-label="Send message"
              className="glossy-btn inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full disabled:opacity-50 cursor-pointer"
            >
              {streaming ? (
                <Bot className="h-4 w-4 animate-pulse" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
