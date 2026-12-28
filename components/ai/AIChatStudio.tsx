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
  GripHorizontal,
  Heart,
  Lock,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  RefreshCw,
  Send,
  SlidersHorizontal,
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
  type PetNameOption,
  type RomanticVibe,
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

const DATE_STARTERS_ID: Record<RomanticVibe, string[]> = {
  cozy: [
    "Lagi ngopi sore nih, duduk sebelah aku sini",
    "Hari ini capek bgt, butuh disemangatin sama kamu",
    "Kangen banget parah, sini temenin aku bentar",
  ],
  latenight: [
    "Belum bisa tidur nih, temenin begadang sambil cerita dong",
    "Malem ini sunyi bgt, untung ada kamu di sini",
    "Bacain kata-kata manis biar aku bisa tidur nyenyak",
  ],
  sunset: [
    "Liat sunset sore ini bareng yuk, vibes-nya lagi cakep bgt",
    "Jalan sore pelan-pelan sambil dengerin cerita hari kamu",
    "Pengen foto berdua pas golden hour gini",
  ],
  rainy: [
    "Di luar lagi hujan, share earphone dengerin lagu yuk",
    "Cuaca dingin bgt, enaknya minum cokelat panas bareng kamu",
    "Hujan gini bikin pengen rebahan santai sambil ngobrol",
  ],
  clingy: [
    "Lagi pengen dimanja nih, muji aku dong hehe",
    "Kasih gombal Gen Z paling manis yang kamu punya",
    "Jujurly hari aku jadi auto happy kalo lagi chat sama kamu",
  ],
};

const DATE_STARTERS_EN: Record<RomanticVibe, string[]> = {
  cozy: [
    "Grabbing afternoon coffee rn, pull up next to me",
    "Long day fr, need some sweet encouragement from you",
    "Lowkey missed you a ton today",
  ],
  latenight: [
    "Can't sleep yet, keep me company for a late-night talk",
    "It's so quiet tonight, glad you're here with me",
    "Say something super comforting before I crash",
  ],
  sunset: [
    "Let's catch this golden hour sunset walk together",
    "Walking slow by the beach with you hits different",
    "Golden hour vibes feel like a whole k-drama scene",
  ],
  rainy: [
    "Rainy day vibes, let's share earphones and chill",
    "Cold outside fr, hot cocoa with you sounds peak",
    "Listening to cozy tracks while it rains",
  ],
  clingy: [
    "Feeling extra soft today, hype me up a little",
    "Drop your sweetest Gen Z compliment rn",
    "Ngl talking to you automatically makes my day better",
  ],
};

const ROMANTIC_VIBES: { id: RomanticVibe; labelId: string; labelEn: string; emoji: string }[] = [
  { id: "cozy", labelId: "Ngopi Sore", labelEn: "Coffee Date", emoji: "☕" },
  { id: "latenight", labelId: "Begadang", labelEn: "Late Night", emoji: "🌙" },
  { id: "sunset", labelId: "Golden Hour", labelEn: "Sunset Walk", emoji: "🌅" },
  { id: "rainy", labelId: "Hujan & Musik", labelEn: "Rainy Vibes", emoji: "🌧️" },
  { id: "clingy", labelId: "Manja & Sweet", labelEn: "Extra Sweet", emoji: "💌" },
];

const PET_NAME_OPTIONS: { id: PetNameOption; label: string }[] = [
  { id: "sayang", label: "sayang" },
  { id: "bub", label: "bub" },
  { id: "bae", label: "bae" },
  { id: "kamu", label: "kamu" },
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
  { id: "santai", labelId: "Gen Z Slay", labelEn: "Gen Z Slay" },
  { id: "manis", labelId: "Soft Slay", labelEn: "Soft Slay" },
  { id: "kocak", labelId: "Chaotic", labelEn: "Chaotic" },
];

const CHAT_STORAGE_PREFIX = "h2h-ai-history-v3-";
const SAVED_AU_STORAGE_KEY = "h2h-ai-saved-au-v1";
const NICKNAME_STORAGE_KEY = "h2h-ai-nickname-v1";
const CHAT_HEIGHT_STORAGE_KEY = "h2h-ai-chat-height-v1";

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
  const [romanticVibe, setRomanticVibe] = useState<RomanticVibe>("cozy");
  const [petName, setPetName] = useState<PetNameOption>("sayang");
  const [savedStories, setSavedStories] = useState<SavedAuStory[]>([]);
  const [showSavedAu, setShowSavedAu] = useState(false);
  const [nickname, setNickname] = useState("");
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [realtimeCtx, setRealtimeCtx] = useState<RealtimeKoreaSnapshot | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [chatHeightPx, setChatHeightPx] = useState<number | null>(null);
  const [isDraggingHeight, setIsDraggingHeight] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const chatSectionRef = useRef<HTMLElement>(null);
  const dragStateRef = useRef<{ startY: number; startHeight: number } | null>(null);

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
        const savedHeight = Number(window.localStorage.getItem(CHAT_HEIGHT_STORAGE_KEY));
        if (Number.isFinite(savedHeight) && savedHeight >= 420 && savedHeight <= 1200) {
          setChatHeightPx(savedHeight);
        }
      } catch {
        // ignore
      }
    }, 0);
    return () => window.clearTimeout(tId);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isFullscreen]);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) setShowControls(false);
      return next;
    });
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isFullscreen) return;
    const rect = chatSectionRef.current?.getBoundingClientRect();
    const startHeight = chatHeightPx ?? Math.round(rect?.height ?? 620);
    dragStateRef.current = { startY: e.clientY, startHeight };
    setIsDraggingHeight(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleResizePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    const delta = e.clientY - dragStateRef.current.startY;
    const maxH = Math.max(560, Math.round(window.innerHeight * 0.92));
    const nextH = Math.min(maxH, Math.max(420, Math.round(dragStateRef.current.startHeight + delta)));
    setChatHeightPx(nextH);
  };

  const handleResizePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    setIsDraggingHeight(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (chatHeightPx) {
      try {
        window.localStorage.setItem(CHAT_HEIGHT_STORAGE_KEY, String(chatHeightPx));
      } catch {
        // ignore
      }
    }
  };

  const handleResizeDoubleClick = () => {
    if (isFullscreen) return;
    const tallH = Math.round(window.innerHeight * 0.88);
    const nextH = chatHeightPx && chatHeightPx >= tallH - 40 ? null : tallH;
    setChatHeightPx(nextH);
    try {
      if (nextH) window.localStorage.setItem(CHAT_HEIGHT_STORAGE_KEY, String(nextH));
      else window.localStorage.removeItem(CHAT_HEIGHT_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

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
        greeting: isId
          ? "yoo S2U! akhirnya mampir juga ke H2H Knowledge Assistant ✨\ndi sini udah sync info resmi Hearts2Hearts dari The Chase sampe ICONIC HEART plus update live terbaru, tinggal spill aja yang lagi lo kepoin fr"
          : "yoo S2U! welcome to H2H Knowledge Assistant ✨\neverything from The Chase to ICONIC HEART plus live updates is locked in right here, just drop whatever you're curious about fr",
        starters: DEFAULT_STARTERS,
        isFictionalRoleplay: false,
      };
    }

    const modeGreeting =
      effectiveMode === "date"
        ? isId
          ? `eyy akhirnya dateng juga ${petName} ${activeMember.emoji}\n*senyum tipis sambil nyodorin minuman hangat* jujurly mood aku langsung naik +1000 aura pas liat kamu nongol, sini duduk deketan aja aku temenin terus fr`
          : `eyy you're finally here ${petName === "kamu" ? "babe" : petName} ${activeMember.emoji}\n*soft smile* ngl my whole mood just went +1000 aura seeing you pop in, just chill right here with me fr`
        : effectiveMode === "au"
          ? isId
            ? `gaspol bikin cerita AU bareng ${activeMember.name} ${activeMember.emoji}\npilih trope di atas terus pencet starter biar plot-nya langsung pecah no cap`
            : `locked in for an AU thread with ${activeMember.name} ${activeMember.emoji}\npick a trope above and hit a starter so the plot goes crazy no cap`
          : isId
            ? `yo bestie! ${activeMember.name} AI udah online nih ${activeMember.emoji}\njujurly lagi gabut tipis sambil dengerin lagu H2H, sini nongkrong bareng aja vibes-nya dijamin slay abis fr`
            : `yo bestie! ${activeMember.name} AI is officially online ${activeMember.emoji}\nlowkey vibing to H2H tracks rn, pull up and hang out because the vibes are immaculate fr`;

    const modeStarters =
      effectiveMode === "date"
        ? isId
          ? DATE_STARTERS_ID[romanticVibe]
          : DATE_STARTERS_EN[romanticVibe]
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
  }, [activeMember, effectiveMode, isId, auTrope, romanticVibe, petName, t.ai.assistantSub, t.ai.assistantTitle]);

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
          romanticVibe,
          petName,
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
      <section
        ref={chatSectionRef}
        style={
          !isFullscreen && chatHeightPx
            ? { height: `${chatHeightPx}px`, maxHeight: "92dvh" }
            : undefined
        }
        className={
          isFullscreen
            ? "fixed inset-0 z-[80] flex h-[100dvh] w-screen flex-col overflow-hidden bg-gradient-to-b from-sky-50 to-white pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"
            : `glass-card flex h-[78dvh] min-h-[520px] max-h-[92dvh] w-full max-w-full min-w-0 flex-col overflow-hidden rounded-[1.75rem] sm:h-[calc(100dvh-10rem)] sm:rounded-[2.25rem] lg:col-span-8 ${
                isDraggingHeight ? "ring-2 ring-sky-400/80 select-none" : ""
              }`
        }
      >
        {/* Chat Header */}
        <div
          className={`w-full min-w-0 border-b border-white/90 bg-gradient-to-r ${companionMeta.accentGradient} ${
            isFullscreen ? "px-3 py-2.5 sm:px-5 sm:py-3" : "p-3 sm:p-4"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              {companionMeta.portraitUrl ? (
                <div
                  className="relative h-10 w-10 shrink-0 rounded-2xl border-2 bg-white p-0.5 shadow sm:h-11 sm:w-11"
                  style={{ borderColor: companionMeta.accentHex }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[0.65rem]">
                    <Image
                      src={companionMeta.portraitUrl}
                      alt={companionMeta.title}
                      fill
                      unoptimized
                      sizes="44px"
                      className="object-cover object-top"
                    />
                  </div>
                  <span
                    className="absolute -right-1.5 -bottom-1.5 flex h-4 w-4 items-center justify-center rounded-full border bg-white text-[10px] shadow-xs sm:h-5 sm:w-5 sm:text-[11px]"
                    style={{ borderColor: companionMeta.accentHex }}
                  >
                    {companionMeta.emoji}
                  </span>
                </div>
              ) : (
                <div className="flex h-10 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-white bg-white px-1.5 shadow sm:h-11 sm:w-14">
                  <H2HLogo className="h-6 w-auto sm:h-7" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="font-display truncate text-base font-bold text-[#162442] sm:text-lg">
                    {companionMeta.title}
                  </h2>
                  <span className="glass-pill hidden whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold text-sky-700 sm:inline-flex">
                    Gemini AI
                  </span>
                </div>
                {realtimeCtx ? (
                  <p className="mt-0.5 flex flex-wrap items-center gap-1 text-[10px] font-bold text-slate-700">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-2 py-0.5 text-emerald-700">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      Seoul {realtimeCtx.kstTimeText} KST · {realtimeCtx.seoulWeather.tempC}°C{" "}
                      {isId ? realtimeCtx.seoulWeather.conditionId : realtimeCtx.seoulWeather.conditionEn}
                    </span>
                  </p>
                ) : (
                  <p className="mt-0.5 truncate text-[11px] font-medium text-slate-700">
                    {companionMeta.subtitle}
                  </p>
                )}
              </div>
            </div>

            {/* Always-visible quick actions: Voice, Controls toggle, Fullscreen */}
            <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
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
                <span className="hidden sm:inline">
                  {isId ? (autoSpeak ? "Suara ON" : "Suara") : autoSpeak ? "Voice ON" : "Voice"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowControls((v) => !v)}
                title={isId ? "Tampilkan/sembunyikan opsi chat" : "Toggle chat controls"}
                aria-expanded={showControls}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
                  showControls
                    ? "bg-[#162442] text-white shadow-xs"
                    : "glass-pill text-slate-700 hover:bg-white"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{isId ? "Opsi" : "Controls"}</span>
              </button>

              <button
                type="button"
                onClick={toggleFullscreen}
                title={
                  isFullscreen
                    ? isId
                      ? "Keluar layar penuh (Esc)"
                      : "Exit fullscreen (Esc)"
                    : isId
                      ? "Layar penuh biar chat lega"
                      : "Expand chat fullscreen"
                }
                aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen chat"}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold transition ${
                  isFullscreen
                    ? "bg-rose-500 text-white shadow-xs hover:bg-rose-600"
                    : "bg-sky-600 text-white shadow-xs hover:bg-sky-700"
                }`}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
                <span>
                  {isFullscreen
                    ? isId
                      ? "Perkecil"
                      : "Exit"
                    : isId
                      ? "Full"
                      : "Full"}
                </span>
              </button>
            </div>
          </div>

          {showControls && (
            <div className="mt-2.5 space-y-2 border-t border-white/60 pt-2.5">
              {/* Utility row: Nickname, Language, Clear */}
              <div className="flex flex-wrap items-center gap-1.5">
                <label className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#162442]">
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

                <label className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-[#162442]">
                  <Globe className="h-3 w-3 text-sky-600" />
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as SupportedLang)}
                    aria-label="AI Chat Language"
                    className="cursor-pointer bg-transparent outline-none"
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
                  className="glass-pill ml-auto inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-white disabled:opacity-50"
                >
                  <Trash2 className="h-3 w-3 text-rose-500" />
                  {t.ai.clear}
                </button>
              </div>

              {companionMeta.isFictionalRoleplay && (
                <>
                  {/* Mode Switcher: Bestie / Pacar Virtual (18+) / Cerita AU */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setChatMode("bestie")}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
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
                            ? "Mode Romantis hanya untuk persona dewasa 18+."
                            : "Romantic mode is only for 18+ adult personas."
                          : undefined
                      }
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        !isAdultCompanion
                          ? "cursor-not-allowed bg-white/40 text-slate-400"
                          : effectiveMode === "date"
                            ? "cursor-pointer bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-xs"
                            : "cursor-pointer bg-white/75 text-rose-700 hover:bg-white"
                      }`}
                    >
                      {isAdultCompanion ? <Heart className="h-3 w-3 fill-current" /> : <Lock className="h-3 w-3" />}
                      {isId ? "Romantis" : "Romantic"}
                      {!isAdultCompanion && " (18+)"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setChatMode("au")}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                        effectiveMode === "au"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "bg-white/75 text-indigo-700 hover:bg-white"
                      }`}
                    >
                      <BookOpen className="h-3 w-3" />
                      {isId ? "Cerita AU" : "AU Story"}
                    </button>

                    {/* Typing Style Selector */}
                    <div className="ml-auto flex items-center gap-0.5 rounded-full bg-white/65 p-0.5">
                      {TYPING_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setTypingStyle(st.id)}
                          className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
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

                  {/* Romantic Mode Vibe + Pet-Name Pills (18+ Wholesome SFW) */}
                  {effectiveMode === "date" && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {ROMANTIC_VIBES.map((vb) => (
                        <button
                          key={vb.id}
                          type="button"
                          onClick={() => setRomanticVibe(vb.id)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition ${
                            romanticVibe === vb.id
                              ? "border-rose-400 bg-rose-50 text-rose-700"
                              : "border-white bg-white/70 text-slate-600 hover:bg-white"
                          }`}
                        >
                          <span>{vb.emoji}</span>
                          {isId ? vb.labelId : vb.labelEn}
                        </button>
                      ))}
                      <div className="ml-auto flex items-center gap-0.5 rounded-full bg-white/70 p-0.5">
                        {PET_NAME_OPTIONS.map((pn) => (
                          <button
                            key={pn.id}
                            type="button"
                            onClick={() => setPetName(pn.id)}
                            className={`cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                              petName === pn.id
                                ? "bg-rose-500 text-white"
                                : "text-slate-600 hover:text-rose-700"
                            }`}
                          >
                            {pn.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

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

                  <div className="rounded-xl border border-amber-200/90 bg-amber-50/90 px-2.5 py-1 text-[10px] font-bold text-amber-900">
                    {effectiveMode === "date"
                      ? isId
                        ? "Mode Romantis AI fiksi (100% SFW/manis ala drakor, bukan member asli). Karakter <18 (Ian & Ye-on) tetap di mode Teman."
                        : "Fictional SFW Romantic AI mode (wholesome romcom, not the real member). Minor personas stay in Bestie mode."
                      : t.ai.disclaimer}
                  </div>
                </>
              )}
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

        {/* Drag-to-resize handle (Desktop + Mobile touch) */}
        {!isFullscreen && (
          <div
            role="separator"
            aria-orientation="horizontal"
            aria-label={isId ? "Tarik untuk atur tinggi chat" : "Drag to resize chat height"}
            title={
              isId
                ? "Tarik ke bawah/atas buat perbesar chat (tap 2x buat expand cepat)"
                : "Drag up/down to resize chat (double-tap to expand)"
            }
            onPointerDown={handleResizePointerDown}
            onPointerMove={handleResizePointerMove}
            onPointerUp={handleResizePointerUp}
            onPointerCancel={handleResizePointerUp}
            onDoubleClick={handleResizeDoubleClick}
            className="group flex h-6 w-full shrink-0 cursor-ns-resize touch-none items-center justify-center gap-1.5 border-t border-sky-100/80 bg-white/90 text-[10px] font-bold text-slate-400 transition select-none hover:bg-sky-50 hover:text-sky-600"
          >
            <GripHorizontal className="h-3.5 w-3.5" />
            <span>{isId ? "Tarik untuk atur tinggi chat" : "Drag to resize chat"}</span>
          </div>
        )}
      </section>
    </div>
  );
}
