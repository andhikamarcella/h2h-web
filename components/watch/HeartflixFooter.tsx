"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAppState } from "@/components/providers/AppStateProvider";

export function HeartflixFooter() {
  const pathname = usePathname();
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";

  if (
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts")
  ) {
    return null;
  }

  return (
    <footer className="mx-auto mt-8 max-w-[1000px] border-t border-white/10 px-6 pt-10 pb-24 text-[13px] text-[#808080] md:px-10 md:pb-14">
      <div className="mb-5 flex flex-wrap items-center gap-4 text-xs text-neutral-300">
        <a
          href="https://www.youtube.com/@hearts2hearts_official"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          YouTube
        </a>
        <a
          href="https://www.instagram.com/hearts2hearts/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Instagram
        </a>
        <a
          href="https://x.com/Hearts2Hearts"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          X / Twitter
        </a>
        <a
          href="https://weverse.io/hearts2hearts"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Weverse
        </a>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
        <Link href="/watch" className="hover:underline">
          {isId ? "Beranda" : "Home"}
        </Link>
        <Link href="/watch/series" className="hover:underline">
          {isId ? "Semua Serial" : "All Series"}
        </Link>
        <Link href="/watch/indonesia" className="hover:underline">
          {isId ? "Koleksi Indonesia" : "Indonesia Hub"}
        </Link>
        <Link href="/watch/episodes" className="hover:underline">
          {isId ? "Terbaru & Populer" : "New & Hot"}
        </Link>

        <Link href="/watch/shorts" className="hover:underline">
          Shorts
        </Link>
        <Link href="/watch/my-list" className="hover:underline">
          {isId ? "Daftar Saya" : "My List"}
        </Link>
        <Link href="/watch/mix" className="hover:underline">
          {isId ? "Playlist Mix" : "Mix Playlist"}
        </Link>
        <Link href="/watch/download" className="hover:underline">
          {isId ? "Unduh Aplikasi" : "Get App"}
        </Link>

        <Link href="/music" className="hover:underline">
          {isId ? "Diskografi & Fanchant" : "Music & Fanchants"}
        </Link>
        <Link href="/members" className="hover:underline">
          {isId ? "Profil Member" : "Members"}
        </Link>
        <Link href="/ai" className="hover:underline">
          {isId ? "AI Pendamping" : "AI Companion"}
        </Link>
        <Link href="/" className="hover:underline">
          H2H Universe
        </Link>
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <span className="border border-[#808080] px-2.5 py-1 font-mono text-[11px] text-[#808080]">
          H2H-S2U
        </span>
        <p className="text-[11px] text-[#666666]">
          {isId ? "Dibuat oleh fans untuk S2U · Referensi arsip: " : "Fan-made for S2U · Archive reference: "}
          <a
            href="https://heartsflix.carrd.co/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-neutral-400"
          >
            heartsflix.carrd.co
          </a>
        </p>
      </div>
    </footer>
  );
}
