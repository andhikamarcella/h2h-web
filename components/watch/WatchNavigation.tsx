"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Check,
  Download,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";
import { HeartflixLogo, HeartflixRibbon } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";
import { usePwa } from "./PwaManager";
import { useAppState } from "@/components/providers/AppStateProvider";
import { useAutoHideChrome } from "@/lib/watch/useAutoHideChrome";
import { SUBTITLE_LANG_OPTIONS } from "./useNetflixCaptions";

const NAV_LINKS = [
  { href: "/watch", labelEn: "Home", labelId: "Beranda", exact: true },
  { href: "/watch/series", labelEn: "Series", labelId: "Serial", exact: false },
  { href: "/watch/indonesia", labelEn: "Indonesia", labelId: "Indonesia", exact: true },
  { href: "/watch/episodes", labelEn: "New & Hot", labelId: "Terbaru", exact: true },
  { href: "/watch/shorts", labelEn: "Shorts", labelId: "Shorts", exact: false },
  { href: "/watch/my-list", labelEn: "My List", labelId: "Daftar Saya", exact: true },
  { href: "/watch/download", labelEn: "Get App", labelId: "Aplikasi", exact: true },
];

const MOBILE_CATEGORY_PILLS = [
  { href: "/watch/indonesia", labelEn: "Indonesia", labelId: "Indonesia" },
  { href: "/watch/series", labelEn: "Series", labelId: "Serial" },
  { href: "/watch/series/stages-specials", labelEn: "Stages & MVs", labelId: "Panggung & MV" },
  { href: "/watch/series/solo-unit-vlogs", labelEn: "Vlogs", labelId: "Vlog" },
  { href: "/watch/series/bh2nd", labelEn: "BH2ND", labelId: "BH2ND" },
  { href: "/watch/my-list", labelEn: "My List", labelId: "Daftar Saya" },
];

export function WatchNavigation() {
  const pathname = usePathname();
  const {
    setSearchOpen,
    setSettingsOpen,
    setShowProfilePicker,
    activeProfileId,
    selectProfile,
    getProfileDisplay,
    settings,
    updateSettings,
    effectiveEcoMode,
    myList,
  } = useWatch();
  const { isStandalone } = usePwa();
  const { resolvedLanguage, setLanguage } = useAppState();
  const [scrolled, setScrolled] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const chromeHidden = useAutoHideChrome(!profileMenuOpen);

  const isFullscreenRoute =
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 16);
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

  const activeProfile = getProfileDisplay(activeProfileId);
  const isId = resolvedLanguage === "id";
  const isDownloadPage = pathname === "/watch/download";
  const isWatchHome = pathname === "/watch";
  const showMobilePills = !scrolled && isWatchHome;
  const mobileTitle = (() => {
    if (isDownloadPage) return isId ? "Aplikasi" : "Get App";
    if (pathname === "/watch/indonesia") return "Indonesia";
    if (pathname === "/watch/series") return isId ? "Serial" : "Series";
    if (pathname.startsWith("/watch/series/")) return isId ? "Episode" : "Episodes";
    if (pathname.startsWith("/watch/collection/")) return isId ? "Koleksi" : "Collection";
    if (pathname === "/watch/episodes") return isId ? "Terbaru" : "New & Hot";
    if (pathname === "/watch/my-list") return isId ? "Daftar Saya" : "My List";
    if (pathname === "/watch/mix") return isId ? "Playlist Mix" : "Mix Playlist";
    if (pathname === "/watch/search") return isId ? "Cari" : "Search";
    if (activeProfileId === "s2u" && !activeProfile.isCustomAvatar) {
      return isId ? "Untuk Kamu" : "For You";
    }
    return isId ? `Untuk ${activeProfile.name}` : `For ${activeProfile.name}`;
  })();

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
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,transform] duration-300 select-none will-change-transform ${
        chromeHidden && !profileMenuOpen
          ? "-translate-y-full md:translate-y-0"
          : "translate-y-0"
      } ${
        scrolled
          ? "bg-[#141414]"
          : "bg-gradient-to-b from-black/80 via-black/40 to-transparent"
      }`}
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingLeft: "env(safe-area-inset-left, 0px)",
        paddingRight: "env(safe-area-inset-right, 0px)",
      }}
    >
      <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between gap-3 px-4 sm:h-[68px] sm:px-8 lg:px-14">
        {/* Left: Desktop = Crisp HEARTFLIX Wordmark + Nav | Mobile = 3D Ribbon + "For {Profile}" */}
        <div className="flex items-center gap-6 lg:gap-10">
          <Link
            href="/watch"
            onClick={() => {
              if (typeof window !== "undefined") {
                window.sessionStorage.setItem("heartflix_intro_played", "1");
              }
            }}
            className="flex shrink-0 items-center gap-2 transition hover:opacity-90"
            aria-label="Heartflix Home"
          >
            {/* Mobile Netflix-App header ("H | For Member") */}
            <span className="flex items-center gap-2 md:hidden">
              <HeartflixRibbon className="h-[22px] w-auto" />
              <span className="text-[17px] font-bold tracking-tight text-white">
                {mobileTitle}
              </span>
            </span>

            {/* Desktop Netflix wordmark */}
            <HeartflixLogo className="hidden h-[23px] w-auto md:inline-block lg:h-[25px]" />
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
                  className={`text-[14px] tracking-normal transition-colors duration-200 ${
                    active
                      ? "font-bold text-white"
                      : "font-normal text-[#e5e5e5] hover:text-[#b3b3b3]"
                  }`}
                >
                  {isId ? item.labelId : item.labelEn}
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

        {/* Right: Download APK/EXE (when in browser), Search, Profile Avatar */}
        <div className="flex items-center gap-2 sm:gap-4">
          {!isStandalone && !isDownloadPage && (
            <Link
              href="/watch/download"
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[4px] bg-white/15 px-2.5 text-[11px] font-semibold text-white transition hover:bg-[#e50914] md:hidden"
              aria-label="Download Heartflix APK or Windows app"
              title="Download App"
            >
              <Download className="h-3.5 w-3.5" />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-sm text-white transition hover:opacity-80"
            aria-label={isId ? "Cari di Heartflix" : "Search Heartflix"}
          >
            <Search className="h-[20px] w-[20px]" strokeWidth={2.2} />
          </button>

          {/* Netflix Profile Avatar + Settings Menu */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setProfileMenuOpen((v) => !v)}
              className="group flex cursor-pointer items-center gap-2 rounded p-0.5 transition hover:opacity-95"
              aria-expanded={profileMenuOpen}
              aria-label="Profile and app settings"
            >
              <div className="relative h-7 w-7 overflow-hidden rounded-[4px] bg-gradient-to-br from-[#e50914] to-[#831010] sm:h-8 sm:w-8">
                {activeProfile.avatarUrl ? (
                  <img
                    src={activeProfile.avatarUrl}
                    alt={activeProfile.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] font-black tracking-tighter text-white">
                    S2U
                  </div>
                )}
              </div>
              <span
                aria-hidden="true"
                className={`hidden h-0 w-0 border-x-[5px] border-t-[5px] border-x-transparent border-t-white transition-transform duration-200 sm:block ${
                  profileMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileMenuOpen && (
              <div className="heartflix-pop-in absolute right-0 mt-2.5 w-[min(calc(100vw-24px),280px)] rounded-[4px] border border-white/15 bg-[#141414] p-3.5 shadow-[0_18px_42px_rgba(0,0,0,0.9)]">
                <div className="flex items-center justify-between pb-2">
                  <p className="text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                    {isId ? "Ganti Profil" : "Switch Profile"}
                  </p>
                  <span className="text-[11px] font-semibold text-white">
                    {activeProfile.name}
                  </span>
                </div>

                {/* Member Profile Grid */}
                <div className="grid grid-cols-3 gap-1.5 pb-3">
                  {(() => {
                    const guestDisplay = getProfileDisplay("s2u");
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          selectProfile("s2u");
                          setProfileMenuOpen(false);
                        }}
                        className={`flex cursor-pointer flex-col items-center gap-1 rounded-[4px] p-1.5 text-[10px] transition ${
                          activeProfileId === "s2u"
                            ? "bg-white/15 text-white ring-1 ring-white/50"
                            : "text-neutral-400 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-[4px] bg-gradient-to-br from-[#e50914] to-[#831010] text-[10px] font-black text-white">
                          {guestDisplay.avatarUrl ? (
                            <img
                              src={guestDisplay.avatarUrl}
                              alt={guestDisplay.name}
                              className="h-full w-full object-cover object-top"
                            />
                          ) : (
                            "S2U"
                          )}
                        </div>
                        <span className="max-w-full truncate font-medium">
                          {guestDisplay.name}
                        </span>
                      </button>
                    );
                  })()}

                  {WATCH_CAST_MEMBERS.map((m) => {
                    const selected = activeProfileId === m.id;
                    const memberDisplay = getProfileDisplay(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          selectProfile(m.id);
                          setProfileMenuOpen(false);
                        }}
                        className={`flex cursor-pointer flex-col items-center gap-1 rounded-[4px] p-1.5 text-[10px] transition ${
                          selected
                            ? "bg-white/15 text-white ring-1 ring-white/50"
                            : "text-neutral-400 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <div className="relative h-8 w-8 overflow-hidden rounded-[4px] bg-neutral-800">
                          {memberDisplay.avatarUrl && (
                            <img
                              src={memberDisplay.avatarUrl}
                              alt={memberDisplay.name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover object-top"
                            />
                          )}
                          {selected && (
                            <span className="absolute right-0 bottom-0 flex h-3.5 w-3.5 items-center justify-center rounded-tl bg-[#e50914] text-white">
                              <Check className="h-2.5 w-2.5" strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className="max-w-full truncate font-medium">
                          {memberDisplay.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Playback Settings + Full Netflix Settings Modal Trigger */}
                <div className="border-t border-white/10 pt-2.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                      <SlidersHorizontal className="h-3 w-3" />
                      {isId ? "Pengaturan Cepat" : "Quick Settings"}
                    </p>
                    {effectiveEcoMode && (
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300">
                        ECO
                      </span>
                    )}
                  </div>
                  <div className="space-y-2 text-xs">
                    <label className="flex cursor-pointer items-center justify-between gap-3">
                      <span className="text-neutral-200">
                        {isId ? "Mode Hemat RAM & CPU" : "Low-RAM Eco Mode"}
                      </span>
                      <input
                        type="checkbox"
                        checked={effectiveEcoMode}
                        onChange={(e) =>
                          updateSettings({ ecoMode: e.target.checked ? "on" : "off" })
                        }
                        className="h-3.5 w-3.5 accent-[#e50914]"
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between gap-3">
                      <span className="text-neutral-200">
                        {isId ? "Putar berikutnya otomatis" : "Auto-play next"}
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
                    <label className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-neutral-200">
                        {isId ? "Bahasa" : "Language"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLanguage(resolvedLanguage === "id" ? "en" : "id")}
                        className="cursor-pointer rounded border border-white/20 bg-[#222] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:border-white"
                      >
                        {resolvedLanguage === "id" ? "Indonesia" : "English"}
                      </button>
                    </label>
                    <label className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="text-neutral-200">
                        {isId ? "Subtitel" : "Subtitles"}
                      </span>
                      <select
                        value={settings.captionLang || "auto"}
                        onChange={(e) =>
                          updateSettings({ captionLang: e.target.value })
                        }
                        aria-label={isId ? "Bahasa subtitel global" : "Global subtitle language"}
                        className="max-w-[120px] rounded border border-white/20 bg-[#222] px-1.5 py-1 text-[11px] font-semibold text-white outline-none focus:border-white"
                      >
                        <option value="auto">{isId ? "Otomatis" : "Auto"}</option>
                        <option value="off">{isId ? "Nonaktif" : "Off"}</option>
                        {SUBTITLE_LANG_OPTIONS.map((opt) => (
                          <option key={opt.code} value={opt.code}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setSettingsOpen(true);
                    }}
                    className="mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-[4px] border border-white/25 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white hover:text-black"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    {isId ? "Semua Pengaturan Netflix" : "All Netflix Settings"}
                  </button>
                </div>

                {!isStandalone && (
                  <div className="mt-3 border-t border-white/10 pt-2.5">
                    <Link
                      href="/watch/download"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex w-full items-center justify-center gap-2 rounded-[4px] bg-[#e50914] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#f40612]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {isId ? "Unduh Aplikasi (APK / PC)" : "Download App (APK / PC)"}
                    </Link>
                  </div>
                )}

                <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2.5 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setShowProfilePicker(true);
                    }}
                    className="flex w-full cursor-pointer items-center justify-center gap-1.5 py-1 text-xs font-medium text-neutral-200 transition hover:text-white"
                  >
                    <Users className="h-3.5 w-3.5" />
                    {isId ? "Kelola Profil" : "Manage Profiles"}
                  </button>
                  <Link
                    href="/"
                    onClick={() => setProfileMenuOpen(false)}
                    className="block text-[11px] text-neutral-500 transition hover:text-neutral-200"
                  >
                    H2H Universe
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Netflix Mobile App Category Filter Pills (Home only, clean subpages) */}
      {showMobilePills && (
        <div className="relative mx-auto max-w-[1600px] md:hidden">
          <div className="flex items-center gap-2 overflow-x-auto px-4 pr-8 pb-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {MOBILE_CATEGORY_PILLS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={`pill-${item.href}`}
                  href={item.href}
                  className={`shrink-0 rounded-full border px-3.5 py-1 text-[12px] font-medium whitespace-nowrap transition ${
                    active
                      ? "border-white bg-white text-black"
                      : "border-white/30 bg-[#141414]/75 text-neutral-100 hover:border-white/70"
                  }`}
                >
                  {isId ? item.labelId : item.labelEn}
                </Link>
              );
            })}
          </div>
          <div className="pointer-events-none absolute top-0 right-0 bottom-2.5 w-8 bg-gradient-to-l from-[#141414] to-transparent" />
        </div>
      )}
    </header>
  );
}
