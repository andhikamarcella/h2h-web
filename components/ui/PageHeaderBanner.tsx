"use client";

import React from "react";
import {
  Calendar,
  Disc3,
  Gamepad2,
  Heart,
  ImageIcon,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";

type BannerKind =
  | "members"
  | "ai"
  | "music"
  | "gallery"
  | "schedule"
  | "community"
  | "games"
  | "merchandise";

export function PageHeaderBanner({ kind }: { kind: BannerKind }) {
  const { t } = useAppState();

  const content: Record<
    BannerKind,
    { badge: string; title: string; desc: string; badgeTone: string; icon: React.ReactNode }
  > = {
    members: {
      badge: t.members.pageBadge,
      title: t.members.pageTitle,
      desc: t.members.pageDesc,
      badgeTone: "border-white bg-white/85 text-sky-600",
      icon: <Sparkles className="h-3.5 w-3.5 text-yellow-500" />,
    },
    ai: {
      badge: t.ai.badge,
      title: t.ai.title,
      desc: t.ai.desc,
      badgeTone: "border-pink-200 bg-pink-50 text-pink-700",
      icon: <Sparkles className="h-3.5 w-3.5" />,
    },
    music: {
      badge: "Official Discography · 2025 – 2026",
      title: t.pages.musicTitle,
      desc: t.pages.musicDesc,
      badgeTone: "border-white bg-white/85 text-sky-600",
      icon: <Disc3 className="h-3.5 w-3.5 text-yellow-500" />,
    },
    gallery: {
      badge: "Visual Archive & Scrapbook",
      title: t.pages.galleryTitle,
      desc: t.pages.galleryDesc,
      badgeTone: "border-white bg-white/85 text-sky-600",
      icon: <ImageIcon className="h-3.5 w-3.5 text-pink-500" />,
    },
    schedule: {
      badge: "Inspired by h2hcalendar.com",
      title: t.pages.scheduleTitle,
      desc: t.pages.scheduleDesc,
      badgeTone: "border-white bg-white/85 text-sky-600",
      icon: <Calendar className="h-3.5 w-3.5 text-sky-500" />,
    },
    community: {
      badge: "Weverse & Live News Feed",
      title: t.pages.communityTitle,
      desc: t.pages.communityDesc,
      badgeTone: "border-white bg-white/85 text-emerald-700",
      icon: <Heart className="h-3.5 w-3.5 fill-emerald-500 text-emerald-600" />,
    },
    games: {
      badge: "H2H Interactive Arcade",
      title: "H2H Arcade & S2U Mini-Games",
      desc: "Play Photocard Memory Match with official member portraits and album covers, catch Lemon Tang citrus drops, and test your S2U trivia knowledge.",
      badgeTone: "border-white bg-white/85 text-sky-700",
      icon: <Gamepad2 className="h-3.5 w-3.5 text-amber-500" />,
    },
    merchandise: {
      badge: "SMTOWN Official Discovery Showcase",
      title: t.pages.merchTitle,
      desc: t.pages.merchDesc,
      badgeTone: "border-white bg-white/85 text-amber-700",
      icon: <ShoppingBag className="h-3.5 w-3.5 text-amber-500" />,
    },
  };

  const item = content[kind];

  return (
    <div className="glass-card animate-fade-up rounded-[1.75rem] p-4 sm:rounded-[2.25rem] sm:p-8 lg:p-10">
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-extrabold tracking-widest uppercase sm:px-3.5 sm:text-xs ${item.badgeTone}`}
      >
        {item.icon}
        {item.badge}
      </span>
      <h1 className="font-display mt-2.5 text-2xl font-bold text-[#162442] sm:mt-3 sm:text-4xl lg:text-5xl">
        {item.title}
      </h1>
      <p className="mt-2 max-w-3xl text-xs leading-relaxed text-slate-700 sm:mt-3 sm:text-base">
        {item.desc}
      </p>
    </div>
  );
}
