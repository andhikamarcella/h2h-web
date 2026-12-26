"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Flame, Home, Laugh } from "lucide-react";
import { useWatch } from "./WatchContext";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useAutoHideChrome } from "@/lib/watch/useAutoHideChrome";

const TABS = [
  { href: "/watch", labelEn: "Home", labelId: "Beranda", icon: Home, exact: true },
  { href: "/watch/episodes", labelEn: "New & Hot", labelId: "Terbaru", icon: Flame, exact: true },
  { href: "/watch/shorts", labelEn: "Shorts", labelId: "Shorts", icon: Laugh, exact: false },
] as const;

export function NetflixBottomBar() {
  const pathname = usePathname();
  const { myList, activeProfileId, getProfileDisplay } = useWatch();
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const chromeHidden = useAutoHideChrome(true);

  if (
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts")
  ) {
    return null;
  }

  const activeProfile = getProfileDisplay(activeProfileId);
  const isMyHeartflixActive = pathname === "/watch/my-list";

  return (
    <nav
      aria-label="Heartflix app navigation"
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#121212] transition-transform duration-300 will-change-transform md:hidden ${
        chromeHidden ? "translate-y-full pointer-events-none" : "translate-y-0"
      }`}
      style={{
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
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
              <Icon
                className={`h-[22px] w-[22px] transition-colors duration-150 ${
                  active ? "text-white" : "text-[#808080]"
                }`}
                strokeWidth={active ? 2.2 : 1.7}
              />
              <span
                className={`text-[10px] leading-none font-medium transition-colors duration-150 ${
                  active ? "text-white" : "text-[#808080]"
                }`}
              >
                {isId ? tab.labelId : tab.labelEn}
              </span>
            </Link>
          );
        })}

        {/* Authentic 2025 Netflix Mobile Tab 4: Active Profile Square for "My Heartflix" */}
        <Link
          href="/watch/my-list"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.sessionStorage.setItem("heartflix_intro_played", "1");
            }
          }}
          className="relative flex h-full flex-col items-center justify-center gap-1 touch-manipulation select-none active:scale-95 transition-transform duration-100"
        >
          <div className="relative">
            <div
              className={`h-[22px] w-[22px] overflow-hidden rounded-[3px] bg-gradient-to-br from-[#e50914] to-[#831010] transition ${
                isMyHeartflixActive
                  ? "ring-[1.5px] ring-white"
                  : "opacity-75"
              }`}
            >
              {activeProfile.avatarUrl ? (
                <img
                  src={activeProfile.avatarUrl}
                  alt={activeProfile.name}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover object-top select-none"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[8px] font-black text-white">
                  S2U
                </div>
              )}
            </div>
            {myList.length > 0 && (
              <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e50914] px-1 text-[8px] font-black leading-none text-white">
                {myList.length > 9 ? "9+" : myList.length}
              </span>
            )}
          </div>
          <span
            className={`text-[10px] leading-none font-medium transition-colors duration-150 ${
              isMyHeartflixActive ? "text-white" : "text-[#808080]"
            }`}
          >
            {isId ? "Daftar Saya" : "My List"}
          </span>
        </Link>
      </div>
    </nav>
  );
}
