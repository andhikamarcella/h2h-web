"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Award,
  CheckCircle2,
  Gamepad2,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { MEMBERS } from "@/lib/data/members";
import { H2HLogo } from "@/components/brand/H2HLogo";
import { useAppState } from "@/components/providers/AppStateProvider";

type GameTab = "memory" | "catcher" | "trivia";
type MemoryDeckMode = "members" | "albums";

interface MemoryCard {
  uid: string;
  pairId: string;
  label: string;
  subLabel: string;
  imageUrl: string;
  accentHex: string;
  badgeEmoji: string;
}

const ALBUM_CARDS = [
  {
    id: "iconic-regular",
    label: "ICONIC HEART",
    subLabel: "Regular Edition",
    imageUrl: "https://hearts2heartsofficial.jp/assets/img/iconic-heart-regular.jpg?v=20457012",
    accentHex: "#38BDF8",
    badgeEmoji: "🩵",
  },
  {
    id: "iconic-umstore",
    label: "ICONIC HEART",
    subLabel: "UM Store Limited",
    imageUrl: "https://hearts2heartsofficial.jp/assets/img/iconic-heart-umstore.jpg?v=20457012",
    accentHex: "#F472B6",
    badgeEmoji: "🎀",
  },
  {
    id: "lemon-jp",
    label: "Lemon Tang",
    subLabel: "JP Exclusive",
    imageUrl: "https://hearts2heartsofficial.jp/assets/img/lemon-tang-jp-exclusive.jpg?v=20457012",
    accentHex: "#EAB308",
    badgeEmoji: "🍋",
  },
  {
    id: "lemon-pb",
    label: "Lemon Tang",
    subLabel: "Photobook Ver.",
    imageUrl: "https://hearts2heartsofficial.jp/assets/img/lemon-tang-photobook-single.jpg?v=20457012",
    accentHex: "#84CC16",
    badgeEmoji: "🌴",
  },
  {
    id: "lemon-keyring",
    label: "Lemon Keyring",
    subLabel: "Collectible Ver.",
    imageUrl: "https://hearts2heartsofficial.jp/assets/img/lemon-tang-keyring.jpg?v=20457012",
    accentHex: "#F59E0B",
    badgeEmoji: "🧁",
  },
  {
    id: "lemon-sticker",
    label: "Lemon Sticker",
    subLabel: "Sticker Edition",
    imageUrl: "https://hearts2heartsofficial.jp/assets/img/lemon-tang-sticker-single.jpg?v=20457012",
    accentHex: "#34D399",
    badgeEmoji: "🌻",
  },
  {
    id: "mv-group",
    label: "H2H 2026 MV",
    subLabel: "Main Visual",
    imageUrl: "https://hearts2heartsofficial.jp/assets/img/mv.jpg?v=20457012",
    accentHex: "#A78BFA",
    badgeEmoji: "✨",
  },
  {
    id: "profile-group",
    label: "H2H Group",
    subLabel: "Official Profile",
    imageUrl: "https://hearts2heartsofficial.jp/assets/img/profile_group.jpg?v=20457012",
    accentHex: "#FB7185",
    badgeEmoji: "💖",
  },
];

interface TriviaQuestion {
  q: string;
  options: string[];
  answerIdx: number;
  fact: string;
}

const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    q: "On which date did Hearts2Hearts officially debut with 'The Chase'?",
    options: ["January 15, 2025", "February 24, 2025", "March 28, 2025", "June 18, 2025"],
    answerIdx: 1,
    fact: "Hearts2Hearts debuted on February 24, 2025 with their 1st single album 'The Chase' at Yes24 Live Hall, Seoul.",
  },
  {
    q: "Which song earned Hearts2Hearts their very first Inkigayo win on March 22, 2026?",
    options: ["The Chase", "FOCUS", "RUDE!", "Lemon Tang"],
    answerIdx: 2,
    fact: "'RUDE!' earned Hearts2Hearts their first-ever Inkigayo trophy on March 22, 2026, alongside Show! Music Core wins.",
  },
  {
    q: "Which member trained for 8 years (longest in H2H), has perfect pitch, and has a twin sister?",
    options: ["Jiwoo", "Yuha", "Stella", "Ye-on"],
    answerIdx: 1,
    fact: "Main Vocalist Yuha (Yu Ha-ram) trained for 8 years, has perfect pitch, and has a twin sister.",
  },
  {
    q: "What did A-na famously sing at her initial SM Entertainment audition?",
    options: [
      "Girls' Generation's 'Into The New World'",
      "The South Korean national anthem",
      "A musical theater ballad",
      "BoA's 'No.1'",
    ],
    answerIdx: 1,
    fact: "A-na famously sang the South Korean national anthem at her initial SM audition!",
  },
  {
    q: "Which Indonesian dish is one of Carmen's favorite foods alongside tteokbokki?",
    options: ["Nasi Padang", "Soto Ayam", "Gado-Gado", "Rawon"],
    answerIdx: 0,
    fact: "Carmen (from Denpasar, Bali) lists Nasi Padang, tteokbokki, samgyeopsal, and bread among her favorites.",
  },
  {
    q: "How many agencies offered Stella casting at her Busan academy audition?",
    options: ["7 out of 20", "12 out of 40", "32 out of 60", "50 out of 60"],
    answerIdx: 2,
    fact: "Stella was cast by 32 out of 60 agencies at a pre-debut Busan academy audition, and also holds a Taekwondo black belt!",
  },
  {
    q: "What is the name of Juun's signature purple alien character?",
    options: ["JJUUILIEN", "Mychuu", "Tonyangi", "Aeham"],
    answerIdx: 0,
    fact: "Juun's purple alien character is JJUUILIEN (👾), and she is known for learning choreography fastest and holding 10+ minute planks!",
  },
  {
    q: "What is the name of maknae Ye-on's pet cat?",
    options: ["Lemon", "Leo", "Blue", "Coco"],
    answerIdx: 1,
    fact: "Ye-on (SM Entertainment's first 2010-born idol) has a pet cat named Leo and loves musical theater.",
  },
  {
    q: "Which Japanese music chart did H2H's 1st Mini Album 'FOCUS' top daily upon release?",
    options: ["Oricon Daily Chart", "Billboard Japan Hot 100", "Recochoku", "LINE Music Weekly"],
    answerIdx: 0,
    fact: "'FOCUS' (released Oct 20, 2025) topped Oricon daily charts in Japan.",
  },
  {
    q: "Which 4 cities hosted Hearts2Hearts' 2026 'HEARTS 2 HOUSE' fanmeeting tour?",
    options: [
      "Seoul, Tokyo, Bangkok, Manila",
      "Seoul, Brooklyn, Los Angeles, Jakarta",
      "Seoul, Osaka, Singapore, Bali",
      "Seoul, London, Paris, Jakarta",
    ],
    answerIdx: 1,
    fact: "HEARTS 2 HOUSE stopped in Seoul (Feb 21–22), Brooklyn (Mar 19), Los Angeles (Mar 22), and Jakarta (Mar 28, Carmen's birthday!).",
  },
];

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(mode: MemoryDeckMode, pairsCount: number): MemoryCard[] {
  const source =
    mode === "members"
      ? MEMBERS.slice(0, pairsCount).map((m) => ({
          id: m.id,
          label: m.name,
          subLabel: m.koreanName,
          imageUrl: m.portraitUrl,
          accentHex: m.accentHex,
          badgeEmoji: m.emoji,
        }))
      : ALBUM_CARDS.slice(0, pairsCount);

  const doubled = source.flatMap((item) => [
    { ...item, pairId: item.id, uid: `${item.id}-a` },
    { ...item, pairId: item.id, uid: `${item.id}-b` },
  ]);

  return shuffleArray(doubled);
}

interface FallingDrop {
  id: number;
  x: number; // percentage 6..94
  y: number; // percentage 0..100
  speed: number;
  kind: "lemon" | "member" | "logo" | "storm";
  emoji: string;
  points: number;
}

export function H2HArcade() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  const [tab, setTab] = useState<GameTab>("memory");

  // --- GAME 1: PHOTOCARD MEMORY MATCH ---
  const [deckMode, setDeckMode] = useState<MemoryDeckMode>("members");
  const [pairsCount, setPairsCount] = useState<4 | 8>(8);
  const [cards, setCards] = useState<MemoryCard[]>(() => buildDeck("members", 8));
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [bestMoves, setBestMoves] = useState<number | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("h2h-arcade-memory-best");
        if (saved) setBestMoves(Number(saved));
      } catch {
        // Ignore
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const resetMemoryGame = (nextMode = deckMode, nextPairs = pairsCount) => {
    setDeckMode(nextMode);
    setPairsCount(nextPairs);
    setCards(buildDeck(nextMode, nextPairs));
    setFlippedUids([]);
    setMatchedPairs([]);
    setMoves(0);
    setLocked(false);
  };

  const handleCardFlip = (card: MemoryCard) => {
    if (locked || flippedUids.includes(card.uid) || matchedPairs.includes(card.pairId)) return;

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const firstCard = cards.find((c) => c.uid === nextFlipped[0]);
      if (firstCard && firstCard.pairId === card.pairId) {
        const nextMatched = [...matchedPairs, card.pairId];
        setMatchedPairs(nextMatched);
        setFlippedUids([]);
        if (nextMatched.length === pairsCount && pairsCount === 8) {
          if (bestMoves === null || nextMoves < bestMoves) {
            setBestMoves(nextMoves);
            try {
              window.localStorage.setItem("h2h-arcade-memory-best", String(nextMoves));
            } catch {
              // Ignore
            }
          }
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlippedUids([]);
          setLocked(false);
        }, 720);
      }
    }
  };

  const memoryWon = matchedPairs.length === pairsCount;

  // --- GAME 2: LEMON TANG & HEART CATCHER ---
  const [catcherRunning, setCatcherRunning] = useState(false);
  const [catcherScore, setCatcherScore] = useState(0);
  const [catcherBest, setCatcherBest] = useState(0);
  const [catcherTime, setCatcherTime] = useState(45);
  const [catcherCombo, setCatcherCombo] = useState(0);
  const [catcherX, setCatcherX] = useState(50);
  const [drops, setDrops] = useState<FallingDrop[]>([]);

  const arenaRef = useRef<HTMLDivElement>(null);
  const catcherXRef = useRef(50);
  const dropSeqRef = useRef(0);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("h2h-arcade-catcher-best");
        if (saved) setCatcherBest(Number(saved));
      } catch {
        // Ignore
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const startCatcher = () => {
    setCatcherScore(0);
    setCatcherCombo(0);
    setCatcherTime(45);
    setDrops([]);
    setCatcherX(50);
    catcherXRef.current = 50;
    setCatcherRunning(true);
  };

  useEffect(() => {
    if (!catcherRunning) return;

    const timerInterval = window.setInterval(() => {
      setCatcherTime((prev) => {
        if (prev <= 1) {
          setCatcherRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    const memberEmojis = MEMBERS.map((m) => m.emoji);
    const spawnInterval = window.setInterval(() => {
      dropSeqRef.current += 1;
      const roll = Math.random();
      let kind: FallingDrop["kind"] = "member";
      let emoji = memberEmojis[Math.floor(Math.random() * memberEmojis.length)];
      let points = 10;

      if (roll < 0.18) {
        kind = "storm";
        emoji = "⛈️";
        points = -15;
      } else if (roll < 0.34) {
        kind = "logo";
        emoji = "🩵";
        points = 25;
      } else if (roll < 0.62) {
        kind = "lemon";
        emoji = "🍋";
        points = 15;
      }

      const newDrop: FallingDrop = {
        id: dropSeqRef.current,
        x: 8 + Math.random() * 84,
        y: -4,
        speed: 0.75 + Math.random() * 0.65,
        kind,
        emoji,
        points,
      };
      setDrops((prev) => [...prev.slice(-18), newDrop]);
    }, 520);

    const tickInterval = window.setInterval(() => {
      setDrops((prev) => {
        const remaining: FallingDrop[] = [];
        for (const d of prev) {
          const nextY = d.y + d.speed * 1.9;
          const caught = nextY >= 80 && nextY <= 92 && Math.abs(d.x - catcherXRef.current) < 11;
          if (caught) {
            if (d.kind === "storm") {
              setCatcherCombo(0);
              setCatcherScore((s) => Math.max(0, s + d.points));
            } else {
              setCatcherCombo((c) => {
                const nextC = c + 1;
                const mult = nextC >= 5 ? 2 : 1;
                setCatcherScore((s) => {
                  const updated = s + d.points * mult;
                  setCatcherBest((b) => {
                    const nextB = Math.max(b, updated);
                    try {
                      window.localStorage.setItem("h2h-arcade-catcher-best", String(nextB));
                    } catch {
                      // Ignore
                    }
                    return nextB;
                  });
                  return updated;
                });
                return nextC;
              });
            }
          } else if (nextY < 102) {
            remaining.push({ ...d, y: nextY });
          }
        }
        return remaining;
      });
    }, 32);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        catcherXRef.current = Math.max(8, catcherXRef.current - 7);
        setCatcherX(catcherXRef.current);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        catcherXRef.current = Math.min(92, catcherXRef.current + 7);
        setCatcherX(catcherXRef.current);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearInterval(timerInterval);
      window.clearInterval(spawnInterval);
      window.clearInterval(tickInterval);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [catcherRunning]);

  const updateCatcherFromPointer = useCallback((clientX: number) => {
    const rect = arenaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const pct = Math.min(92, Math.max(8, ((clientX - rect.left) / rect.width) * 100));
    catcherXRef.current = pct;
    setCatcherX(pct);
  }, []);

  // --- GAME 3: S2U DEEP TRIVIA CHALLENGE ---
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [triviaScore, setTriviaScore] = useState(0);
  const [triviaFinished, setTriviaFinished] = useState(false);

  const currentQ = TRIVIA_QUESTIONS[qIdx];

  const handleSelectOption = (idx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(idx);
    if (idx === currentQ.answerIdx) {
      setTriviaScore((s) => s + 1);
    }
  };

  const nextQuestion = () => {
    if (qIdx + 1 >= TRIVIA_QUESTIONS.length) {
      setTriviaFinished(true);
    } else {
      setQIdx((i) => i + 1);
      setSelectedOpt(null);
    }
  };

  const resetTrivia = () => {
    setQIdx(0);
    setSelectedOpt(null);
    setTriviaScore(0);
    setTriviaFinished(false);
  };

  return (
    <div className="space-y-8">
      {/* Game Mode Selector */}
      <div className="glass-card rounded-[2rem] p-3 sm:p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setTab("memory")}
            className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold transition cursor-pointer sm:text-sm ${
              tab === "memory"
                ? "glossy-btn text-white"
                : "border border-white bg-white/80 text-[#162442] hover:bg-white"
            }`}
          >
            <Layers className="h-4 w-4" />
            {isId ? "Cocokkan Photocard" : "Photocard Memory Match"}
          </button>

          <button
            type="button"
            onClick={() => setTab("catcher")}
            className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold transition cursor-pointer sm:text-sm ${
              tab === "catcher"
                ? "glossy-lemon-btn"
                : "border border-white bg-white/80 text-[#162442] hover:bg-white"
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            {isId ? "Tangkap Lemon Tang" : "Lemon Tang Catcher"}
          </button>

          <button
            type="button"
            onClick={() => setTab("trivia")}
            className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-extrabold transition cursor-pointer sm:text-sm ${
              tab === "trivia"
                ? "glossy-pink-btn text-white"
                : "border border-white bg-white/80 text-[#162442] hover:bg-white"
            }`}
          >
            <Award className="h-4 w-4" />
            {isId ? "Kuis Fakta S2U" : "S2U Deep Trivia"}
          </button>
        </div>
      </div>

      {/* TAB 1: PHOTOCARD MEMORY MATCH */}
      {tab === "memory" && (
        <section className="glass-card animate-fade-up rounded-[2rem] p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#162442]">
                {isId ? "Memory Match Koleksi H2H" : "H2H Collectible Memory Match"}
              </h2>
              <p className="text-xs text-slate-600">
                {isId
                  ? "Balik dan cocokkan foto resmi member atau cover album Hearts2Hearts!"
                  : "Flip and match official member portraits or Hearts2Hearts album editions!"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => resetMemoryGame("members", pairsCount)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                  deckMode === "members" ? "glossy-pink-btn" : "glass-pill text-[#162442]"
                }`}
              >
                8 Members
              </button>
              <button
                type="button"
                onClick={() => resetMemoryGame("albums", pairsCount)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold cursor-pointer ${
                  deckMode === "albums" ? "glossy-lemon-btn" : "glass-pill text-[#162442]"
                }`}
              >
                Album Covers
              </button>
              <button
                type="button"
                onClick={() => resetMemoryGame(deckMode, pairsCount === 8 ? 4 : 8)}
                className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-bold text-[#162442] cursor-pointer"
              >
                {pairsCount === 8 ? "16 Cards (Full)" : "8 Cards (Quick)"}
              </button>
              <button
                type="button"
                onClick={() => resetMemoryGame(deckMode, pairsCount)}
                className="glass-pill inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold text-sky-700 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* Score Strip */}
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="glass-pill rounded-full px-3.5 py-1.5 font-mono text-xs font-bold text-[#162442]">
              Pairs: {matchedPairs.length}/{pairsCount}
            </span>
            <span className="glass-pill rounded-full px-3.5 py-1.5 font-mono text-xs font-bold text-sky-700">
              Moves: {moves}
            </span>
            {bestMoves !== null && (
              <span className="glass-pill inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-mono text-xs font-bold text-amber-700">
                <Trophy className="h-3.5 w-3.5 text-amber-500" /> Best (8p): {bestMoves}
              </span>
            )}
          </div>

          {memoryWon && (
            <div className="animate-fade-up mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-white bg-gradient-to-r from-yellow-100 via-sky-100 to-pink-100 p-5 shadow-md">
              <div>
                <p className="font-display text-xl font-bold text-[#162442]">
                  🎉 {isId ? "Semua Photocard Cocok!" : "All Photocards Matched!"}
                </p>
                <p className="text-xs font-semibold text-slate-700">
                  Cleared {pairsCount} pairs in {moves} moves!
                </p>
              </div>
              <button
                type="button"
                onClick={() => resetMemoryGame(deckMode, pairsCount)}
                className="glossy-btn rounded-full px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                Play Again
              </button>
            </div>
          )}

          {/* Responsive Card Grid */}
          <div
            className={`grid gap-3 sm:gap-4 ${
              pairsCount === 4 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-4"
            }`}
          >
            {cards.map((card) => {
              const revealed =
                flippedUids.includes(card.uid) || matchedPairs.includes(card.pairId);
              const matched = matchedPairs.includes(card.pairId);

              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleCardFlip(card)}
                  aria-label={`Flip card ${revealed ? card.label : "hidden"}`}
                  className="perspective-1000 touch-press group relative aspect-[3/4] w-full cursor-pointer"
                >
                  <div
                    className={`preserve-3d relative h-full w-full transition-transform duration-500 ${
                      revealed ? "rotate-y-180" : ""
                    }`}
                  >
                    {/* Card Back */}
                    <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 border-white bg-gradient-to-br from-sky-200 via-white to-yellow-100 p-2 shadow-md">
                      <H2HLogo className="h-5 w-auto opacity-85 sm:h-7" />
                      <span className="mt-2 rounded-full bg-white/80 px-2 py-0.5 text-[9px] font-extrabold tracking-widest text-sky-700 uppercase">
                        H2H
                      </span>
                    </div>

                    {/* Card Front */}
                    <div
                      className={`backface-hidden rotate-y-180 absolute inset-0 overflow-hidden rounded-2xl border-[3px] bg-white p-1 shadow-md ${
                        matched ? "ring-4 ring-yellow-300/80" : ""
                      }`}
                      style={{ borderColor: card.accentHex }}
                    >
                      <div className="relative h-full w-full overflow-hidden rounded-xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={card.imageUrl}
                          alt={card.label}
                          className="h-full w-full object-cover object-top"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent p-1.5 text-left">
                          <p className="truncate text-[10px] font-extrabold text-white sm:text-xs">
                            {card.label}
                          </p>
                        </div>
                        <span
                          className="absolute right-1 bottom-1 flex h-5 w-5 items-center justify-center rounded-full border bg-white text-[10px] shadow"
                          style={{ borderColor: card.accentHex }}
                        >
                          {card.badgeEmoji}
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 2: LEMON TANG CATCHER */}
      {tab === "catcher" && (
        <section className="glass-card animate-fade-up rounded-[2rem] p-5 sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#162442]">
                {isId ? "Tangkap Lemon Tang & Hati H2H" : "Lemon Tang & Heart Catcher"}
              </h2>
              <p className="text-xs text-slate-600">
                {isId
                  ? "Geser/tahan jari di layar (atau gunakan mouse / tombol panah) untuk menangkap 🍋 dan emblem member, hindari ⛈️!"
                  : "Drag/hold your finger on touch devices (or move mouse / arrow keys) to catch 🍋 and member icons, avoid ⛈️!"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="glass-pill rounded-full px-3.5 py-1.5 font-mono text-xs font-bold text-[#162442]">
                Score: {catcherScore}
              </span>
              <span className="glass-pill rounded-full px-3.5 py-1.5 font-mono text-xs font-bold text-rose-600">
                Time: {catcherTime}s
              </span>
              {catcherCombo >= 3 && (
                <span className="rounded-full bg-yellow-300 px-3 py-1.5 text-xs font-extrabold text-[#162442]">
                  🔥 x{catcherCombo >= 5 ? 2 : 1} Streak ({catcherCombo})
                </span>
              )}
              <span className="glass-pill inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-mono text-xs font-bold text-amber-700">
                <Trophy className="h-3.5 w-3.5 text-amber-500" /> Best: {catcherBest}
              </span>
            </div>
          </div>

          <div
            ref={arenaRef}
            onPointerDown={(e) => updateCatcherFromPointer(e.clientX)}
            onPointerMove={(e) => {
              if (catcherRunning) updateCatcherFromPointer(e.clientX);
            }}
            onTouchMove={(e) => {
              if (catcherRunning && e.touches[0]) {
                updateCatcherFromPointer(e.touches[0].clientX);
              }
            }}
            className="scrapbook-grid relative h-[400px] w-full touch-none select-none overflow-hidden rounded-[1.75rem] border-4 border-white bg-gradient-to-b from-sky-100/90 via-white/85 to-yellow-100/90 shadow-inner sm:h-[440px]"
          >
            {!catcherRunning ? (
              <div className="flex h-full flex-col items-center justify-center p-6 text-center">
                <div className="mb-4 flex h-16 items-center justify-center rounded-3xl border-2 border-white bg-white px-4 shadow-lg">
                  <H2HLogo className="h-9 w-auto" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#162442]">
                  {catcherTime === 0
                    ? `Time's Up! Score: ${catcherScore}`
                    : "Ready to Catch Lemon Tang?"}
                </h3>
                <p className="mt-1.5 max-w-md text-xs text-slate-600">
                  🍋 = +15 · Member Icons = +10 · 🩵 Bonus = +25 · 5+ Streak = 2x Points!
                </p>
                <button
                  type="button"
                  onClick={startCatcher}
                  className="glossy-lemon-btn mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold cursor-pointer"
                >
                  <Play className="h-4 w-4" />
                  {catcherTime === 0 ? "Play Again" : "Start 45s Arcade"}
                </button>
              </div>
            ) : (
              <>
                {drops.map((d) => (
                  <div
                    key={d.id}
                    style={{ left: `${d.x}%`, top: `${d.y}%` }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-2xl sm:text-3xl"
                  >
                    {d.kind === "logo" ? (
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-sky-300 bg-white p-1 shadow">
                        <H2HLogo className="h-4 w-auto" />
                      </span>
                    ) : (
                      d.emoji
                    )}
                  </div>
                ))}

                {/* Fanlight Catcher Paddle */}
                <div
                  style={{ left: `${catcherX}%` }}
                  className="pointer-events-none absolute bottom-4 flex -translate-x-1/2 items-center gap-1.5 rounded-full border-2 border-white bg-gradient-to-r from-sky-400 via-cyan-300 to-yellow-300 px-5 py-2 shadow-lg"
                >
                  <Sparkles className="h-4 w-4 text-white" />
                  <span className="font-display text-xs font-extrabold text-[#162442]">
                    S2U FANLIGHT
                  </span>
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* TAB 3: S2U DEEP TRIVIA */}
      {tab === "trivia" && (
        <section className="glass-card animate-fade-up rounded-[2rem] p-5 sm:p-8">
          {triviaFinished ? (
            <div className="py-8 text-center">
              <Trophy className="mx-auto h-14 w-14 text-amber-500" />
              <h2 className="font-display mt-3 text-3xl font-bold text-[#162442]">
                Quiz Complete! {triviaScore} / {TRIVIA_QUESTIONS.length}
              </h2>
              <p className="mt-2 text-sm font-semibold text-sky-700">
                Rank:{" "}
                {triviaScore >= 9
                  ? "🌟 H2H Universe Legend"
                  : triviaScore >= 6
                  ? "🍋 Lemon Tang Ace"
                  : "🩵 S2U Rising Star"}
              </p>
              <button
                type="button"
                onClick={resetTrivia}
                className="glossy-pink-btn mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-xs font-bold cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" /> Play Trivia Again
              </button>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-6">
              <div className="flex items-center justify-between">
                <span className="glass-pill rounded-full px-3.5 py-1 font-mono text-xs font-bold text-sky-700">
                  Question {qIdx + 1} / {TRIVIA_QUESTIONS.length}
                </span>
                <span className="glass-pill rounded-full px-3.5 py-1 font-mono text-xs font-bold text-pink-600">
                  Score: {triviaScore}
                </span>
              </div>

              <h2 className="font-display text-xl font-bold text-[#162442] sm:text-2xl">
                {currentQ.q}
              </h2>

              <div className="grid gap-3">
                {currentQ.options.map((opt, idx) => {
                  const chosen = selectedOpt === idx;
                  const isCorrect = idx === currentQ.answerIdx;
                  let styleClass =
                    "border border-white bg-white/85 text-[#162442] hover:bg-white";
                  if (selectedOpt !== null) {
                    if (isCorrect) {
                      styleClass = "border-2 border-emerald-400 bg-emerald-50 text-emerald-900";
                    } else if (chosen) {
                      styleClass = "border-2 border-rose-400 bg-rose-50 text-rose-900";
                    } else {
                      styleClass = "border border-white bg-white/50 text-slate-400";
                    }
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={selectedOpt !== null}
                      onClick={() => handleSelectOption(idx)}
                      className={`touch-press flex items-center justify-between rounded-2xl px-4 py-3.5 text-left text-sm font-bold shadow-xs transition cursor-pointer ${styleClass}`}
                    >
                      <span>{opt}</span>
                      {selectedOpt !== null && isCorrect && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {selectedOpt !== null && chosen && !isCorrect && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOpt !== null && (
                <div className="animate-fade-up space-y-4 rounded-2xl border border-sky-100 bg-sky-50/90 p-4 text-xs leading-relaxed text-slate-700">
                  <p>
                    <strong className="text-sky-800">Verified Fact:</strong> {currentQ.fact}
                  </p>
                  <button
                    type="button"
                    onClick={nextQuestion}
                    className="glossy-btn rounded-full px-5 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    {qIdx + 1 >= TRIVIA_QUESTIONS.length ? "See Final Rank" : "Next Question →"}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
