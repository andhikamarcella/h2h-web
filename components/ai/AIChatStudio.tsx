"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertTriangle,
  Bot,
  Check,
  Copy,
  Globe,
  RefreshCw,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { MEMBERS } from "@/lib/data/members";
import { LANGUAGE_OPTIONS, type SupportedLang } from "@/lib/data/i18n";
import { useAppState } from "@/components/providers/AppStateProvider";
import { H2HLogo } from "@/components/brand/H2HLogo";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const DEFAULT_STARTERS = [
  "Tell me something about Hearts2Hearts!",
  "What is your favorite H2H song?",
  "Can you tell me about the latest comeback?",
  "Let's talk about Lemon Tang!",
  "Tell me about the members!",
];

const CHAT_STORAGE_PREFIX = "h2h-ai-history-v1-";

function makeMessageId(prefix: string, seq: number): string {
  return `${prefix}-${seq}-${Math.random().toString(36).slice(2, 7)}`;
}

export function AIChatStudio() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { language, setLanguage, t } = useAppState();

  const rawParam = searchParams.get("companion");
  const companionId =
    rawParam && (rawParam === "assistant" || MEMBERS.some((m) => m.id === rawParam))
      ? rawParam
      : "assistant";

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

    return {
      id: activeMember.id,
      title: activeMember.aiCompanion.title,
      subtitle: `${activeMember.name} (${activeMember.koreanName}) · ${activeMember.aiCompanion.tagline}`,
      emoji: activeMember.emoji,
      portraitUrl: activeMember.portraitUrl,
      accentHex: activeMember.accentHex,
      accentGradient: activeMember.gradientClass,
      greeting: activeMember.aiCompanion.greeting,
      starters: [...activeMember.aiCompanion.starterPrompts, "Let's talk about Lemon Tang!"],
      isFictionalRoleplay: true,
    };
  }, [activeMember, t.ai.assistantSub, t.ai.assistantTitle]);

  const selectCompanion = (nextId: string) => {
    if (streaming) return;
    router.replace(nextId === "assistant" ? "/ai" : `/ai?companion=${nextId}`, { scroll: false });
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setErrorMsg(null);
      try {
        const saved = window.localStorage.getItem(`${CHAT_STORAGE_PREFIX}${companionId}`);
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
          id: `greeting-${companionId}`,
          role: "assistant",
          content: companionMeta.greeting,
        },
      ]);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [companionId, companionMeta.greeting]);

  useEffect(() => {
    if (messages.length === 0) return;
    try {
      window.localStorage.setItem(
        `${CHAT_STORAGE_PREFIX}${companionId}`,
        JSON.stringify(messages.slice(-30))
      );
    } catch {
      // Ignore storage quota
    }
  }, [messages, companionId]);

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

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companionId,
          language,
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
      window.localStorage.setItem(`${CHAT_STORAGE_PREFIX}${companionId}`, JSON.stringify(reset));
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
                    src={member.portraitUrl}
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
                        src={member.portraitUrl}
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
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <label className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[#162442]">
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
            <div className="mt-3 rounded-2xl border border-amber-200/90 bg-amber-50/90 px-3.5 py-2 text-[11px] font-extrabold tracking-wide text-amber-900">
              {t.ai.disclaimer}
            </div>
          )}
        </div>

        {/* Messages Feed */}
        <div
          ref={scrollRef}
          className="scrapbook-grid flex-1 space-y-4 overflow-y-auto p-4 sm:p-6"
        >
          {messages.map((msg) => {
            const isUser = msg.role === "user";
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
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 py-1 text-xs font-semibold text-sky-600">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-sky-400" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-yellow-400 [animation-delay:120ms]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-pink-400 [animation-delay:240ms]" />
                      <span className="ml-1">{t.ai.thinking}</span>
                    </div>
                  )}

                  {!isUser && msg.content && (
                    <div className="mt-2 flex items-center justify-end gap-2 border-t border-slate-100 pt-1.5 text-[11px] text-slate-400">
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
