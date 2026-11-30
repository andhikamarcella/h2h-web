"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartflixLogo } from "./HeartflixLogo";

export function HeartflixFooter() {
  const pathname = usePathname();
  if (
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts")
  ) {
    return null;
  }

  return (
    <footer className="border-t border-white/10 bg-[#141414] px-4 py-8 text-xs text-neutral-500 sm:px-8 lg:px-12">
      <div className="mx-auto flex max-w-[1520px] flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <HeartflixLogo className="h-5 w-auto sm:h-6" />
            <span
              className="h-6 w-[1.5px] bg-neutral-600 sm:h-7"
              aria-hidden="true"
            />
            <img
              src="/images/h2h-crest-logo.png"
              alt="Hearts2Hearts"
              width={52}
              height={52}
              className="-mx-1.5 -my-2 h-11 w-11 object-contain sm:h-13 sm:w-13"
            />
          </div>
          <p className="mt-2 max-w-xl text-[11px] text-neutral-400">
            Streaming Hearts2Hearts&apos; official series, Shorts, behind-the-scenes
            episodes, performances, and member vlogs on Heartflix. Video
            copyrights belong to SM Entertainment &amp; Hearts2Hearts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-neutral-400">
          <Link href="/watch" className="hover:text-white">
            Home
          </Link>
          <Link href="/watch/series" className="hover:text-white">
            Series
          </Link>
          <Link href="/watch/episodes" className="hover:text-white">
            Episodes
          </Link>
          <Link href="/watch/shorts" className="hover:text-white">
            Shorts
          </Link>
          <Link href="/watch/my-list" className="hover:text-white">
            My List
          </Link>
          <a
            href="https://www.youtube.com/channel/UC7Q3HUnJA3nvjZR2JeMn2Cw/playlists"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            Official YouTube
          </a>
          <Link href="/" className="text-neutral-300 hover:text-white">
            Back to Universe
          </Link>
        </div>
      </div>
    </footer>
  );
}
