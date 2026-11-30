"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Flame, Home, Laugh } from "lucide-react";
import { useWatch } from "./WatchContext";

const TABS = [
  { href: "/watch", label: "Home", icon: Home, exact: true },
  { href: "/watch/episodes", label: "New & Hot", icon: Flame, exact: true },
  { href: "/watch/shorts", label: "Fast Laughs", icon: Laugh, exact: false },
  { href: "/watch/my-list", label: "My Heartflix", icon: Bookmark, exact: true },
] as const;

export function NetflixBottomBar() {
  const pathname = usePathname();
  const { myList } = useWatch();

  if (
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts")
  ) {
    return null;
  }

  return (
    <nav
      aria-label="Heartflix app navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#121212]/95 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="grid h-[54px] grid-cols-4 items-center">
        {TABS.map((tab) => {
          const active = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.sessionStorage.setItem("heartflix_intro_played", "1");
                }
              }}
              className={`relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] transition-colors touch-manipulation select-none ${
                active ? "font-semibold text-white" : "font-normal text-neutral-400 active:text-neutral-200"
              }`}
            >
              <div className="relative">
                <Icon
                  className={`h-[19px] w-[19px] ${
                    active ? "text-white" : "text-neutral-400"
                  }`}
                  strokeWidth={active ? 2.4 : 1.8}
                />
                {tab.href === "/watch/my-list" && myList.length > 0 && (
                  <span className="absolute -top-1 -right-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#e50914] px-1 text-[8px] font-bold text-white">
                    {myList.length > 9 ? "9+" : myList.length}
                  </span>
                )}
              </div>
              <span className="leading-none">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
