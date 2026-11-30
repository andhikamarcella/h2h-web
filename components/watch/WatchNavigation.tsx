"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Check,
  ChevronDown,
  Download,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";
import { HeartflixLogo } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";
import { usePwa } from "./PwaManager";

const NAV_LINKS = [
  { href: "/watch", label: "Home", exact: true },
  { href: "/watch/series", label: "Series", exact: false },
  { href: "/watch/episodes", label: "New & Hot", exact: true },
  { href: "/watch/shorts", label: "Fast Laughs", exact: false },
  {
    href: "/watch/series/solo-unit-vlogs",
    label: "Vlogs",
    exact: true,
  },
  { href: "/watch/my-list", label: "My List", exact: true },
];

const MOBILE_CATEGORY_PILLS = [
  { href: "/watch/series", label: "Series" },
  { href: "/watch/series/stages-specials", label: "Stages & MVs" },
  { href: "/watch/series/solo-unit-vlogs", label: "Vlogs" },
  { href: "/watch/series/bh2nd", label: "BH2ND" },
  { href: "/watch/my-list", label: "My List" },
];

const PROFILE_STORAGE_KEY = "heartflix_active_profile_v1";

export function WatchNavigation() {
  const pathname = usePathname();
  const { setSearchOpen, setShowProfilePicker, settings, updateSettings, myList } = useWatch();
  const { canInstall, triggerInstall } = usePwa();
  const [scrolled, setScrolled] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [activeProfileId, setActiveProfileId] = useState<string>("s2u");
  const menuRef = useRef<HTMLDivElement | null>(null);

  const isFullscreenRoute =
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!saved) return;
    const t = window.setTimeout(() => setActiveProfileId(saved), 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    if (profileMenuOpen) {
      document.addEventListener("mousedown", onClickOutside);
    }
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [profileMenuOpen]);

  if (isFullscreenRoute) {
    return null;
  }

  const selectProfile = (id: string) => {
    setActiveProfileId(id);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(PROFILE_STORAGE_KEY, id);
    }
  };

  const activeMember = WATCH_CAST_MEMBERS.find((m) => m.id === activeProfileId);

  const isLinkActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    if (href === "/watch/series") {
      return (
        pathname === "/watch/series" ||
        (pathname.startsWith("/watch/series/") &&
          pathname !== "/watch/series/solo-unit-vlogs")
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 select-none ${
        scrolled
          ? "bg-[#141414]/96 shadow-[0_6px_28px_rgba(0,0,0,0.65)] backdrop-blur-md"
          : "bg-gradient-to-b from-black/90 via-black/50 to-transparent"
      }`}
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <div className="mx-auto flex h-14 max-w-[1520px] items-center justify-between gap-3 px-4 sm:h-[68px] sm:px-8 lg:px-12">
        {/* Left: HEARTFLIX Logo + H2H Crest + Desktop Nav */}
        <div className="flex items-center gap-5 lg:gap-8">
          <Link
            href="/watch"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.sessionStorage.setItem("heartflix_intro_played", "1");
              }
            }}
            className="flex shrink-0 items-center gap-2.5 transition hover:opacity-90"
            aria-label="Heartflix Home"
          >
            <HeartflixLogo className="h-[19px] w-auto sm:h-[22px]" />
            <span
              className="h-4 w-[1.5px] bg-[#737373]/70 sm:h-5"
              aria-hidden="true"
            />
            <img
              src="/images/h2h-crest-logo.png"
              alt="Hearts2Hearts"
              width={44}
              height={44}
              className="-mx-1 -my-1 h-9 w-9 object-contain sm:h-11 sm:w-11"
            />
          </Link>

          <nav
            className="hidden items-center gap-5 md:flex"
            aria-label="Heartflix navigation"
          >
            {NAV_LINKS.map((item) => {
              const active = isLinkActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-[13px] tracking-tight transition-colors ${
                    active
                      ? "font-bold text-white"
                      : "font-normal text-[#e5e5e5]/85 hover:text-[#b3b3b3]"
                  }`}
                >
                  {item.label}
                  {item.href === "/watch/my-list" && myList.length > 0 && (
                    <span className="ml-1 text-[11px] text-neutral-400">
                      ({myList.length})
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right: Install PWA, Search, Netflix Profile Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {canInstall && (
            <button
              type="button"
              onClick={() => void triggerInstall()}
              className="inline-flex h-8 items-center gap-1.5 rounded bg-white/12 px-2.5 text-[11px] font-semibold text-white ring-1 ring-white/20 backdrop-blur-sm transition hover:bg-[#e50914] hover:ring-[#e50914]"
              aria-label="Install Heartflix App"
              title="Install Heartflix App"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Get App</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-neutral-100 transition hover:bg-white/10 sm:w-auto sm:gap-1.5 sm:px-2"
            aria-label="Search Heartflix"
          >
            <Search className="h-[19px] w-[19px] sm:h-4 sm:w-4" />
            <span className="hidden text-xs font-medium lg:inline">Search</span>
          </button>

          {/* Netflix Profile Avatar + Settings Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="group flex items-center gap-1.5 rounded p-0.5 transition hover:opacity-95"
              aria-expanded={profileMenuOpen}
              aria-label="Profile and app settings"
            >
              <div className="relative h-7 w-7 overflow-hidden rounded-[4px] border border-white/20 bg-gradient-to-br from-[#e50914] to-[#831010] sm:h-8 sm:w-8">
                {activeMember ? (
                  <img
                    src={activeMember.fandomPortraitUrl}
                    alt={activeMember.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] font-black tracking-tighter text-white">
                    S2U
                  </div>
                )}
              </div>
              <ChevronDown
                className={`hidden h-3.5 w-3.5 text-neutral-300 transition-transform sm:block ${
                  profileMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileMenuOpen && (
              <div className="heartflix-pop-in absolute right-0 mt-2.5 w-68 rounded-md border border-white/15 bg-[#141414]/98 p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.85)] backdrop-blur-xl">
                <div className="flex items-center justify-between pb-2">
                  <p className="text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                    Viewing As
                  </p>
                  <span className="text-[11px] font-semibold text-white">
                    {activeMember ? activeMember.name : "S2U (All)"}
                  </span>
                </div>

                {/* Member Profile Grid */}
                <div className="grid grid-cols-5 gap-1.5 pb-3">
                  <button
                    type="button"
                    onClick={() => selectProfile("s2u")}
                    className={`flex flex-col items-center gap-1 rounded p-1 transition ${
                      activeProfileId === "s2u"
                        ? "bg-white/12 ring-1 ring-white"
                        : "hover:bg-white/5"
                    }`}
                    title="S2U (All)"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-gradient-to-br from-[#e50914] to-[#831010] text-[10px] font-black text-white">
                      S2U
                    </div>
                    <span className="max-w-full truncate text-[9px] text-neutral-300">
                      S2U
                    </span>
                  </button>
                  {WATCH_CAST_MEMBERS.map((m) => {
                    const selected = activeProfileId === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => selectProfile(m.id)}
                        className={`relative flex flex-col items-center gap-1 rounded p-1 transition ${
                          selected
                            ? "bg-white/12 ring-1 ring-white"
                            : "hover:bg-white/5"
                        }`}
                        title={m.name}
                      >
                        <div className="relative h-9 w-9 overflow-hidden rounded-[4px] bg-neutral-800">
                          <img
                            src={m.fandomPortraitUrl}
                            alt={m.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover object-top"
                          />
                          {selected && (
                            <span className="absolute right-0.5 bottom-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#e50914] text-white">
                              <Check className="h-2.5 w-2.5" />
                            </span>
                          )}
                        </div>
                        <span className="max-w-full truncate text-[9px] text-neutral-300">
                          {m.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-white/10 pt-2.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                    <SlidersHorizontal className="h-3 w-3" /> Playback
                  </p>
                  <div className="mt-2 space-y-2 text-xs">
                    <label className="flex cursor-pointer items-center justify-between gap-3">
                      <span className="text-neutral-200">
                        Autoplay next episode
                      </span>
                      <input
                        type="checkbox"
                        checked={settings.autoplayNext}
                        onChange={(e) =>
                          updateSettings({ autoplayNext: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-[#e50914]"
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between gap-3">
                      <span className="text-neutral-200">Hero full preview</span>
                      <input
                        type="checkbox"
                        checked={settings.heroPreview}
                        onChange={(e) =>
                          updateSettings({ heroPreview: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-[#e50914]"
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between gap-3">
                      <span className="text-neutral-200">
                        Hover popup previews
                      </span>
                      <input
                        type="checkbox"
                        checked={settings.hoverPreview}
                        onChange={(e) =>
                          updateSettings({ hoverPreview: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-[#e50914]"
                      />
                    </label>
                  </div>
                </div>

                {canInstall && (
                  <div className="mt-3 border-t border-white/10 pt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        void triggerInstall();
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded bg-[#e50914] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#f40612]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Install Heartflix App
                    </button>
                  </div>
                )}

                <div className="mt-2.5 border-t border-white/10 pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setShowProfilePicker(true);
                    }}
                    className="mb-2 w-full text-[11px] text-neutral-300 transition hover:text-white"
                  >
                    Switch Profile
                  </button>
                  <Link
                    href="/"
                    onClick={() => setProfileMenuOpen(false)}
                    className="text-[11px] text-neutral-500 transition hover:text-neutral-200"
                  >
                    Switch to H2H Universe
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Netflix Mobile App Category Filter Pills */}
      {!scrolled && (
        <div className="mx-auto flex max-w-[1520px] items-center gap-2 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden">
          {MOBILE_CATEGORY_PILLS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={`pill-${item.href}`}
                href={item.href}
                className={`shrink-0 rounded-full border px-3.5 py-1 text-[11px] font-medium whitespace-nowrap backdrop-blur-md transition ${
                  active
                    ? "border-white bg-white text-black"
                    : "border-white/30 bg-black/40 text-neutral-100 hover:border-white/60"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}
