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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#121212] md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="grid h-[58px] grid-cols-4">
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
              className="relative flex h-full flex-col items-center justify-center gap-1 touch-manipulation select-none active:scale-95 transition-transform duration-100"
            >
              {/* Active top indicator bar */}
              {active && (
                <span className="absolute top-0 inset-x-6 h-[2px] rounded-b-full bg-[#e50914]" />
              )}

              <div className="relative">
                <Icon
                  className={`h-[22px] w-[22px] transition-colors duration-150 ${
                    active ? "text-white" : "text-[#808080]"
                  }`}
                  strokeWidth={active ? 2.2 : 1.6}
                />
                {tab.href === "/watch/my-list" && myList.length > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e50914] px-1 text-[8px] font-black text-white leading-none">
                    {myList.length > 9 ? "9+" : myList.length}
                  </span>
                )}
              </div>

              <span
                className={`text-[10px] leading-none font-medium transition-colors duration-150 ${
                  active ? "text-white" : "text-[#808080]"
                }`}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
