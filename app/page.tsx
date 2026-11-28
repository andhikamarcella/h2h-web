import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Calendar,
  Disc3,
  ExternalLink,
  Heart,
  MessageCircleHeart,
  Play,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";
import { CinematicIntro } from "@/components/home/CinematicIntro";
import { MEMBERS } from "@/lib/data/members";
import { DISCOGRAPHY } from "@/lib/data/discography";
import { SCHEDULE_EVENTS } from "@/lib/data/schedule";
import { MERCH_ITEMS } from "@/lib/data/merchandise";
import { MemberPortraitArtwork } from "@/components/members/MemberPortraitArtwork";
import { FramedMediaPlayer } from "@/components/media/FramedMediaPlayer";
import { H2HLogo } from "@/components/brand/H2HLogo";

export default function HomePage() {
  const featuredRelease = DISCOGRAPHY[1]; // Lemon Tang
  const japanRelease = DISCOGRAPHY[0]; // ICONIC HEART
  const highlights = SCHEDULE_EVENTS.slice(0, 4);

  return (
    <>
      <CinematicIntro />

      <div className="mx-auto max-w-7xl space-y-16 px-4 pt-6 pb-8 sm:px-6">
        {/* HERO SECTION */}
        <section className="glass-card relative overflow-hidden rounded-[2.5rem] p-6 sm:p-10 lg:p-14">
          <div className="scrapbook-grid pointer-events-none absolute inset-0 opacity-50" />
          <div className="pointer-events-none absolute -top-20 right-10 h-64 w-64 rounded-full bg-yellow-200/60 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-8 h-72 w-72 rounded-full bg-sky-300/45 blur-3xl" />

          <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
            {/* Editorial Copy */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <div className="glass-pill inline-flex items-center rounded-2xl px-3.5 py-2 shadow-xs">
                  <H2HLogo className="h-7 w-auto" />
                </div>
                <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white bg-white/85 px-3.5 py-1.5 text-xs font-extrabold tracking-widest text-sky-600 uppercase shadow-xs">
                  <Sparkles className="h-3.5 w-3.5 text-yellow-500" />
                  Lemon Tang Era · Official Fan Portal
                </div>
              </div>

              <h1 className="font-display mt-5 text-4xl leading-[1.06] font-bold tracking-tight text-[#162442] sm:text-6xl">
                EIGHT HEARTS.{" "}
                <span className="bg-gradient-to-r from-sky-500 via-cyan-500 to-pink-500 bg-clip-text text-transparent">
                  ONE UNIVERSE.
                </span>{" "}
                INFINITE CONNECTIONS.
              </h1>

              <p className="mt-4 max-w-2xl text-sm font-bold tracking-[0.14em] text-sky-700 uppercase">
                EVERY HEART HAS A STORY · CONNECTED THROUGH HEARTS · WELCOME TO THE H2H UNIVERSE
              </p>

              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700">
                Step inside a glossy Frutiger Aero &amp; Lemon Tang digital scrapbook dedicated to{" "}
                <strong>Hearts2Hearts (하츠투하츠)</strong> and <strong>S2U</strong>—explore all
                eight members, stream official music videos, track live schedules, and chat with
                Gemini-powered AI companions.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/ai"
                  className="glossy-pink-btn inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold"
                >
                  <MessageCircleHeart className="h-4 w-4" />
                  Talk to H2H AI Companions
                </Link>
                <Link
                  href="/music"
                  className="glossy-lemon-btn inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold"
                >
                  <Disc3 className="h-4 w-4" />
                  Explore Discography
                </Link>
                <Link
                  href="/members"
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-[#162442] hover:bg-white"
                >
                  <Users className="h-4 w-4 text-sky-500" />
                  Meet the 8 Members
                </Link>
              </div>
            </div>

            {/* Hero Visual Card — Latest Releases */}
            <div className="lg:col-span-5">
              <div className="holo-foil relative rounded-[2rem] border-2 border-white bg-gradient-to-br from-yellow-100/90 via-white/85 to-sky-100/90 p-5 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-yellow-300/90 px-3 py-1 text-[11px] font-extrabold text-[#162442]">
                    🍋 FEATURED RELEASE
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {featuredRelease.releaseDate}
                  </span>
                </div>

                <Link
                  href={`/music/${featuredRelease.slug}`}
                  className="group relative mt-4 block aspect-video overflow-hidden rounded-2xl border-2 border-white shadow-md"
                >
                  <Image
                    src={featuredRelease.coverUrl}
                    alt={featuredRelease.youtubeTitle}
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                    priority
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20 transition group-hover:bg-slate-900/10">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-white/85 text-sky-600 shadow-lg backdrop-blur">
                      <Play className="ml-0.5 h-5 w-5 fill-sky-500" />
                    </span>
                  </div>
                </Link>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#162442]">
                      {featuredRelease.title}
                    </h2>
                    <p className="text-xs font-semibold text-slate-600">
                      {featuredRelease.type} · 6 Tracks
                    </p>
                  </div>
                  <Link
                    href={`/music/${japanRelease.slug}`}
                    className="rounded-2xl border border-white bg-sky-100/90 px-3 py-1.5 text-right text-[11px] font-bold text-sky-900 transition hover:bg-sky-200"
                  >
                    <span className="block text-[9px] uppercase opacity-75">Japan 1st Single</span>
                    {japanRelease.title} →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8 MEMBERS PHOTOBOOK STRIP */}
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold tracking-[0.2em] text-sky-600 uppercase">
                Collectible Digital Photobook
              </p>
              <h2 className="font-display mt-1 text-3xl font-bold text-[#162442]">
                Meet All Eight Hearts
              </h2>
            </div>
            <Link
              href="/members"
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white"
            >
              View Full Member Profiles <ArrowRight className="h-3.5 w-3.5 text-sky-500" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {MEMBERS.map((member) => (
              <Link
                key={member.id}
                href={`/members/${member.slug}`}
                className="group transition-transform duration-300 hover:-translate-y-1.5"
              >
                <MemberPortraitArtwork member={member} compact />
              </Link>
            ))}
          </div>
        </section>

        {/* AI COMPANION SPOTLIGHT */}
        <section className="glass-card relative overflow-hidden rounded-[2.5rem] p-6 sm:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-3 py-1 text-xs font-extrabold text-pink-700">
                <Sparkles className="h-3.5 w-3.5" />
                POWERED BY GOOGLE GEMINI
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-4xl">
                H2H Knowledge Assistant &amp; 8 Fictional AI Companions
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base">
                Ask verified questions about Hearts2Hearts’ debut, Lemon Tang concepts, tracks, and
                official schedules—or enjoy warm, multilingual fictional roleplay conversations with
                JIWOO AI, CARMEN AI, YUHA AI, STELLA AI, JUUN AI, A-NA AI, IAN AI, and YE-ON AI.
              </p>
              <p className="mt-2 rounded-2xl border border-amber-200 bg-amber-50/85 px-3.5 py-2 text-xs font-bold text-amber-900">
                AI FAN COMPANION — FICTIONAL ROLEPLAY, NOT THE REAL MEMBER.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/ai"
                  className="glossy-btn inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold"
                >
                  Open AI Studio <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/ai?companion=carmen"
                  className="glass-pill inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-[#162442] hover:bg-white"
                >
                  🌴 Chat with Carmen AI
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-6">
              {MEMBERS.map((member) => (
                <Link
                  key={member.id}
                  href={`/ai?companion=${member.id}`}
                  className="glass-pill group flex flex-col items-center rounded-3xl p-3.5 text-center transition hover:-translate-y-1 hover:bg-white"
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

        {/* FRAMED MEDIA DECK */}
        <section>
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-extrabold tracking-[0.2em] text-sky-600 uppercase">
                Collectible Digital Media Gadget
              </p>
              <h2 className="font-display mt-1 text-3xl font-bold text-[#162442]">
                Watch &amp; Switch Official Platforms
              </h2>
            </div>
            <Link
              href="/socials"
              className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white"
            >
              Full Social Media Hub <ArrowRight className="h-3.5 w-3.5 text-sky-500" />
            </Link>
          </div>
          <FramedMediaPlayer />
        </section>

        {/* WEVERSE, SCHEDULE & MERCH BENTO */}
        <section className="grid gap-6 lg:grid-cols-3">
          {/* Weverse & Live Updates */}
          <div className="glass-card flex flex-col justify-between rounded-[2rem] p-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                <Heart className="h-3.5 w-3.5 fill-emerald-500 text-emerald-600" />
                WEVERSE &amp; LIVE UPDATES
              </span>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#162442]">
                Official Community &amp; YouTube Feed
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Connect on Hearts2Hearts’ official Weverse community or track real-time official
                YouTube uploads and verified comeback announcements.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/community"
                className="glossy-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
              >
                Open Community Feed <ArrowRight className="h-3.5 w-3.5" />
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
          <div className="glass-card flex flex-col justify-between rounded-[2rem] p-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-800">
                <Calendar className="h-3.5 w-3.5" />
                H2H CALENDAR
              </span>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#162442]">
                Milestones &amp; Birthdays
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-700">
                {highlights.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-white bg-white/75 px-3 py-2"
                  >
                    <span className="truncate font-semibold">{ev.title}</span>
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
                Open Monthly Calendar <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Official Merch */}
          <div className="glass-card flex flex-col justify-between rounded-[2rem] p-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-100 px-3 py-1 text-xs font-extrabold text-amber-800">
                <ShoppingBag className="h-3.5 w-3.5" />
                SMTOWN MERCH SHOWCASE
              </span>
              <h3 className="font-display mt-3 text-2xl font-bold text-[#162442]">
                Albums, Fanlights &amp; Kits
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                Discover verified editions like the Official Fanlight,{" "}
                <em>{MERCH_ITEMS[1].name}</em>, and Japan exclusives—linking straight to official
                SMTOWN stores.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                href="/merchandise"
                className="glossy-pink-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
              >
                Explore Merchandise <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
