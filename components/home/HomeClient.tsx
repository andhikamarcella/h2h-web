"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  Disc3,
  ExternalLink,
  Gamepad2,
  Heart,
  MessageCircleHeart,
  Play,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { MEMBERS } from "@/lib/data/members";
import { DISCOGRAPHY } from "@/lib/data/discography";
import { SCHEDULE_EVENTS } from "@/lib/data/schedule";
import { MERCH_ITEMS } from "@/lib/data/merchandise";
import { MemberPortraitArtwork } from "@/components/members/MemberPortraitArtwork";
import { FramedMediaPlayer } from "@/components/media/FramedMediaPlayer";
import { H2HLogo } from "@/components/brand/H2HLogo";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { S2UStarterGuide } from "@/components/home/S2UStarterGuide";
import { useAppState } from "@/components/providers/AppStateProvider";

export function HomeClient() {
  const { t, resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const featuredRelease =
    DISCOGRAPHY.find((d) => d.slug === "lemon-tang") ?? DISCOGRAPHY[1];
  const japanRelease =
    DISCOGRAPHY.find((d) => d.slug === "iconic-heart") ?? DISCOGRAPHY[0];
  const highlights = SCHEDULE_EVENTS.slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 pt-5 pb-10 sm:space-y-16 sm:px-6 sm:pt-7">
      {/* HERO SECTION */}
      <section className="glass-card animate-fade-up relative overflow-hidden rounded-[2rem] p-5 sm:rounded-[2.5rem] sm:p-10 lg:p-12">
        <div className="scrapbook-grid pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -top-20 right-10 h-64 w-64 rounded-full bg-yellow-200/60 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-8 h-72 w-72 rounded-full bg-sky-300/45 blur-3xl" />

        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Editorial Copy */}
          <div className="min-w-0 lg:col-span-6 xl:col-span-7">
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              <div className="glass-pill inline-flex items-center rounded-2xl px-3.5 py-2 shadow-xs">
                <H2HLogo className="h-6 w-auto sm:h-7" />
              </div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3 py-1.5 text-[11px] font-extrabold tracking-widest text-sky-600 uppercase shadow-xs sm:text-xs">
                <Sparkles className="h-3.5 w-3.5 text-yellow-500" />
                {t.home.badge}
              </div>
            </div>

            <h1 className="font-display mt-5 text-3xl leading-[1.08] font-bold tracking-tight text-[#162442] sm:text-5xl xl:text-6xl">
              EIGHT HEARTS.{" "}
              <span className="bg-gradient-to-r from-sky-500 via-cyan-500 to-pink-500 bg-clip-text text-transparent">
                ONE UNIVERSE.
              </span>{" "}
              INFINITE CONNECTIONS.
            </h1>

            <p className="mt-4 max-w-2xl text-xs font-bold tracking-[0.14em] text-sky-700 uppercase sm:text-sm">
              {t.home.heroLead}
            </p>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
              {t.home.heroDesc}
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
              <Link
                href="/watch"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#e50914] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_24px_-8px_rgba(229,9,20,0.65)] transition hover:bg-[#f40612] active:scale-[0.98]"
              >
                <Play className="h-4 w-4 fill-white" />
                {isId ? "Tonton Heartflix" : "Watch Heartflix"}
              </Link>
              <Link
                href="/ai"
                className="glossy-pink-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold"
              >
                <MessageCircleHeart className="h-4 w-4" />
                {t.home.ctaAi}
              </Link>
              <Link
                href="/music"
                className="glossy-lemon-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold"
              >
                <Disc3 className="h-4 w-4" />
                {t.home.ctaMusic}
              </Link>
              <Link
                href="/members"
                className="glass-pill inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-[#162442] hover:bg-white"
              >
                <Users className="h-4 w-4 text-sky-500" />
                {t.home.ctaMembers}
              </Link>
              <Link
                href="/games"
                className="glass-pill inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-amber-800 hover:bg-yellow-50"
              >
                <Gamepad2 className="h-4 w-4 text-amber-500" />
                H2H Arcade
              </Link>
            </div>
          </div>

          {/* Hero Visual Card — Official Group MV Photo + Featured Releases */}
          <div className="min-w-0 lg:col-span-6 xl:col-span-5">
            <div className="holo-foil relative rounded-[2rem] border-2 border-white bg-gradient-to-br from-yellow-100/90 via-white/85 to-sky-100/90 p-4 shadow-xl sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-yellow-300/90 px-3 py-1 text-[10px] font-extrabold text-[#162442] sm:text-[11px]">
                  ✨ OFFICIAL 2026 VISUAL
                </span>
                <span className="font-mono text-[11px] font-bold text-slate-600">
                  {japanRelease.releaseDate}
                </span>
              </div>

              <Link
                href={`/music/${japanRelease.slug}`}
                className="group relative mt-3.5 block aspect-[4/3] overflow-hidden rounded-2xl border-2 border-white bg-white shadow-md sm:aspect-[16/11]"
              >
                <Image
                  src="https://i.ytimg.com/vi/chl0R8C4NJ8/maxresdefault.jpg"
                  alt="Hearts2Hearts official 8-member visual"
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top transition duration-500 group-hover:scale-105"
                  priority
                />
                <div className="absolute inset-0 flex items-end justify-between bg-gradient-to-t from-slate-950/50 via-transparent to-transparent p-3.5">
                  <span className="rounded-full border border-white/80 bg-white/85 px-3 py-1 text-[11px] font-extrabold text-[#162442] backdrop-blur">
                    ICONIC HEART · Lemon Tang
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-white/90 text-sky-600 shadow-lg transition group-hover:scale-110">
                    <Play className="ml-0.5 h-4 w-4 fill-sky-500" />
                  </span>
                </div>
              </Link>

              <div className="mt-3.5 grid grid-cols-2 gap-2.5">
                <Link
                  href={`/music/${featuredRelease.slug}`}
                  className="rounded-2xl border border-white bg-white/85 px-3 py-2 text-left transition hover:bg-white"
                >
                  <span className="block text-[9px] font-extrabold tracking-wider text-amber-600 uppercase">
                    2nd Mini Album
                  </span>
                  <span className="font-display text-sm font-bold text-[#162442]">
                    {featuredRelease.title} →
                  </span>
                </Link>
                <Link
                  href={`/music/${japanRelease.slug}`}
                  className="rounded-2xl border border-white bg-sky-100/90 px-3 py-2 text-left transition hover:bg-sky-200/80"
                >
                  <span className="block text-[9px] font-extrabold tracking-wider text-sky-700 uppercase">
                    Japan 1st Single
                  </span>
                  <span className="font-display text-sm font-bold text-sky-950">
                    {japanRelease.title} →
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STRUCTURED QUICK HUB BENTO */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          {
            href: "/watch",
            badge: "HEARTFLIX",
            badgeClass: "bg-[#e50914] text-white",
            title: isId ? "Streaming 742+ Episode" : "742+ Episodes & Shorts",
            desc: isId
              ? "Serial resmi, Collab Indonesia, Weverse Live & Subtitel H2H Spesial."
              : "Official series, Indonesia collabs, Weverse Live & H2H Special subtitles.",
          },
          {
            href: "/ai",
            badge: "LIVE SEOUL AI",
            badgeClass: "bg-pink-500 text-white",
            title: isId ? "AI Companion + Suara" : "AI Companion + Voice",
            desc: isId
              ? "Tersinkron jam & cuaca Seoul live, mode Teman, Romantis & Cerita AU."
              : "Live Seoul clock & weather sync, Bestie, Romantic & interactive AU modes.",
          },
          {
            href: "/music",
            badge: `${DISCOGRAPHY.length} RILISAN`,
            badgeClass: "bg-amber-400 text-[#162442]",
            title: isId ? "Diskografi & Fanchant" : "Discography & Fanchant",
            desc: isId
              ? "Dari The Chase sampai Next Chapter, lengkap lirik & panduan fanchant S2U."
              : "From The Chase to Next Chapter with lyrics, credits & S2U fanchant guides.",
          },
          {
            href: "/watch/download",
            badge: "APP v1.2.0",
            badgeClass: "bg-sky-600 text-white",
            title: isId ? "Aplikasi APK & PC (.exe)" : "Android APK & Windows App",
            desc: isId
              ? "Ringan untuk laptop lama & HP Android/Google TV dengan Mode Hemat RAM."
              : "Lightweight installer for Windows PC, Android & Google TV with Eco Mode.",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="glass-card group flex flex-col justify-between rounded-3xl p-4 transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-5"
          >
            <div>
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase ${card.badgeClass}`}
              >
                {card.badge}
              </span>
              <h2 className="font-display mt-2.5 text-sm font-bold text-[#162442] group-hover:text-sky-600 sm:text-base">
                {card.title}
              </h2>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600">
                {card.desc}
              </p>
            </div>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-sky-700">
              {isId ? "Buka" : "Open"} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </section>

      {/* 8 MEMBERS PHOTOBOOK STRIP */}
      <RevealOnScroll>
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold tracking-[0.2em] text-sky-600 uppercase">
                {t.home.membersStripEyebrow}
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#162442] sm:text-3xl">
                {t.home.membersStripTitle}
              </h2>
            </div>
            <Link
              href="/members"
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white"
            >
              {t.home.membersStripCta} <ArrowRight className="h-3.5 w-3.5 text-sky-500" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-8">
            {MEMBERS.map((member, index) => (
              <RevealOnScroll key={member.id} delayMs={index * 45}>
                <Link
                  href={`/members/${member.slug}`}
                  className="group block transition-transform duration-300 hover:-translate-y-1.5 active:scale-[0.98]"
                >
                  <MemberPortraitArtwork member={member} compact />
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </section>
      </RevealOnScroll>

      {/* AI COMPANION SPOTLIGHT */}
      <RevealOnScroll delayMs={60}>
        <section className="glass-card relative overflow-hidden rounded-[2rem] p-5 sm:rounded-[2.5rem] sm:p-10">
          <div className="grid min-w-0 items-center gap-8 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-xs font-extrabold text-pink-700">
                <Sparkles className="h-3.5 w-3.5" />
                POWERED BY GOOGLE GEMINI
              </span>
              <h2 className="font-display mt-3 text-2xl font-bold text-[#162442] sm:text-4xl">
                {t.home.aiSectionTitle}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                {t.home.aiSectionDesc}
              </p>
              <p className="mt-2.5 rounded-2xl border border-amber-200 bg-amber-50/85 px-3.5 py-2 text-xs font-bold text-amber-900">
                {t.home.aiDisclaimer}
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
                <Link
                  href="/ai"
                  className="glossy-btn inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold"
                >
                  {t.home.openAiStudio} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/ai?companion=carmen"
                  className="glass-pill inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-[#162442] hover:bg-white"
                >
                  🌴 Carmen AI
                </Link>
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-6">
              {MEMBERS.map((member) => (
                <Link
                  key={member.id}
                  href={`/ai?companion=${member.id}`}
                  className="glass-pill group flex flex-col items-center rounded-3xl p-3 text-center transition duration-300 hover:-translate-y-1 hover:bg-white active:scale-[0.98]"
                >
                  <div
                    className="relative h-14 w-14 rounded-2xl border-2 bg-white p-0.5 shadow-sm transition-transform group-hover:scale-105"
                    style={{ borderColor: member.accentHex }}
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[0.7rem]">
                      <Image
                        src={member.portraitUrl}
                        alt={member.name}
                        fill
                        unoptimized
                        loading="lazy"
                        sizes="56px"
                        className="object-cover object-top"
                      />
                    </div>
                    <span
                      className="absolute -right-1.5 -bottom-1.5 flex h-5 w-5 items-center justify-center rounded-full border bg-white text-[11px] shadow-xs"
                      style={{ borderColor: member.accentHex }}
                    >
                      {member.emoji}
                    </span>
                  </div>
                  <span className="font-display mt-2.5 text-sm font-bold text-[#162442]">
                    {member.aiCompanion.title}
                  </span>
                  <span className="mt-0.5 text-[10px] font-semibold text-sky-600">
                    {member.mbti} · Fictional AI
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* FRAMED MEDIA DECK */}
      <RevealOnScroll delayMs={80}>
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold tracking-[0.2em] text-sky-600 uppercase">
                {t.home.mediaEyebrow}
              </p>
              <h2 className="font-display mt-1 text-2xl font-bold text-[#162442] sm:text-3xl">
                {t.home.mediaTitle}
              </h2>
            </div>
            <Link
              href="/socials"
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white"
            >
              {t.home.fullSocialHub} <ArrowRight className="h-3.5 w-3.5 text-sky-500" />
            </Link>
          </div>
          <FramedMediaPlayer />
        </section>
      </RevealOnScroll>

      {/* WEVERSE, SCHEDULE & MERCH BENTO */}
      <RevealOnScroll delayMs={100}>
        <section className="grid w-full max-w-full min-w-0 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {/* Weverse & Live Updates */}
          <div className="glass-card flex min-w-0 w-full max-w-full flex-col justify-between overflow-hidden rounded-[2rem] p-5 transition hover:-translate-y-1 sm:p-6">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                <Heart className="h-3.5 w-3.5 fill-emerald-500 text-emerald-600" />
                WEVERSE &amp; LIVE UPDATES
              </span>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#162442]">
                {t.home.weverseTitle}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{t.home.weverseDesc}</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/community"
                className="glossy-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
              >
                {t.home.openCommunity} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <a
                href="https://weverse.io/hearts2hearts"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-[#162442]"
              >
                Weverse <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Schedule */}
          <div className="glass-card flex min-w-0 w-full max-w-full flex-col justify-between overflow-hidden rounded-[2rem] p-5 transition hover:-translate-y-1 sm:p-6">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-800">
                <Calendar className="h-3.5 w-3.5" />
                H2H CALENDAR
              </span>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#162442]">
                {t.home.scheduleTitle}
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {highlights.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-white bg-white/75 px-3 py-2"
                  >
                    <span className="min-w-0 flex-1 truncate font-semibold">{ev.title}</span>
                    <span className="font-mono shrink-0 text-[11px] font-bold text-sky-700">
                      {ev.date}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5">
              <Link
                href="/schedule"
                className="glossy-lemon-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
              >
                {t.home.openCalendar} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Official Merch */}
          <div className="glass-card flex min-w-0 w-full max-w-full flex-col justify-between overflow-hidden rounded-[2rem] p-5 transition hover:-translate-y-1 sm:p-6 md:col-span-2 lg:col-span-1">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-100 px-3 py-1 text-xs font-extrabold text-amber-800">
                <ShoppingBag className="h-3.5 w-3.5" />
                SMTOWN MERCH SHOWCASE
              </span>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#162442]">
                {t.home.merchTitle}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {t.home.merchDesc} ({MERCH_ITEMS[1].name})
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/merchandise"
                className="glossy-pink-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
              >
                {t.home.exploreMerch} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* S2U STARTER GUIDE & MEMBER CHEMI */}
      <RevealOnScroll delayMs={110}>
        <S2UStarterGuide />
      </RevealOnScroll>
    </div>
  );
}
