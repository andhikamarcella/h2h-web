"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, SlidersHorizontal, X, ArrowLeft } from "lucide-react";
import { HeartflixLogo } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";

const NAV_LINKS = [
  { href: "/watch", label: "Home", exact: true },
  { href: "/watch/series", label: "Series", exact: false },
  { href: "/watch/episodes", label: "Episodes", exact: true },
  { href: "/watch/shorts", label: "Shorts", exact: false },
  {
    href: "/watch/series/solo-unit-vlogs",
    label: "Vlogs",
    exact: true,
  },
  { href: "/watch/my-list", label: "My List", exact: true },
];

export function WatchNavigation() {
  const pathname = usePathname();
  const { setSearchOpen, settings, updateSettings, myList } = useWatch();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const prefsRef = useRef<HTMLDivElement | null>(null);

  const isFullscreenRoute =
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts");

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
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) {
        setPrefsOpen(false);
      }
    };
    if (prefsOpen) {
      document.addEventListener("mousedown", onClickOutside);
    }
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [prefsOpen]);

  if (isFullscreenRoute) {
    return null;
  }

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
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || mobileMenuOpen
          ? "bg-[#141414]/96 shadow-[0_6px_28px_rgba(0,0,0,0.65)] backdrop-blur-md"
          : "bg-gradient-to-b from-black/85 via-black/45 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-14 max-w-[1520px] items-center justify-between gap-4 px-4 sm:h-[68px] sm:px-8 lg:px-12">
        {/* Left: HEARTFLIX Logo | Original Sky-Blue H2H Crest Logo + Navigation */}
        <div className="flex items-center gap-5 lg:gap-8">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/watch"
              onClick={() => {
                if (typeof window !== "undefined") {
                  window.sessionStorage.setItem("heartflix_intro_played", "1");
                }
              }}
              className="flex shrink-0 items-center transition hover:opacity-90"
              aria-label="Heartflix Home"
            >
              <HeartflixLogo className="h-[18px] w-auto sm:h-[22px]" />
            </Link>
            <span
              className="h-4 w-[1.5px] bg-[#737373]/70 sm:h-5"
              aria-hidden="true"
            />
            <Link
              href="/"
              className="flex shrink-0 items-center transition hover:scale-105"
              title="Back to H2H UNIVERSE"
              aria-label="Hearts2Hearts Universe Home"
            >
              <img
                src="/images/h2h-crest-logo.png"
                alt="Hearts2Hearts"
                width={52}
                height={52}
                className="-mx-1.5 -my-1.5 h-11 w-11 object-contain sm:h-13 sm:w-13"
              />
            </Link>
          </div>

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

        {/* Right: Search, Playback Prefs, Universe */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-sm px-2 text-neutral-100 transition hover:bg-white/10"
            aria-label="Search Heartflix"
          >
            <Search className="h-4 w-4" />
            <span className="hidden text-xs font-medium lg:inline">Search</span>
          </button>

          <div className="relative" ref={prefsRef}>
            <button
              type="button"
              onClick={() => setPrefsOpen((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-sm px-2 text-xs font-medium text-neutral-200 transition hover:bg-white/10 hover:text-white"
              aria-expanded={prefsOpen}
              aria-label="Playback preferences"
              title="Playback preferences"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="hidden sm:inline">Playback</span>
            </button>

            {prefsOpen && (
              <div className="heartflix-pop-in absolute right-0 mt-2 w-60 rounded border border-white/15 bg-[#181818] p-3.5 shadow-2xl">
                <p className="text-[11px] font-bold tracking-wider text-neutral-400 uppercase">
                  Playback Settings
                </p>
                <div className="mt-2.5 space-y-2.5 text-xs">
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
                <div className="mt-3 border-t border-white/10 pt-2.5">
                  <Link
                    href="/"
                    onClick={() => setPrefsOpen(false)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-300 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Return to H2H UNIVERSE
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/"
            className="hidden items-center gap-1 rounded-sm border border-white/15 px-2.5 py-1 text-xs font-medium text-neutral-300 transition hover:border-white/40 hover:bg-white/10 hover:text-white xl:inline-flex"
          >
            Universe
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-sm text-neutral-200 touch-manipulation transition hover:bg-white/10 hover:text-white md:hidden"
            aria-label={
              mobileMenuOpen ? "Close Heartflix menu" : "Open Heartflix menu"
            }
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Netflix-style compact quick filter pills on mobile browse */}
      {!scrolled && !mobileMenuOpen && (
        <div className="mx-auto flex max-w-[1520px] items-center gap-2 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden">
          {NAV_LINKS.filter((item) => item.href !== "/watch").map((item) => {
            const active = isLinkActive(item.href, item.exact);
            return (
              <Link
                key={`pill-${item.href}`}
                href={item.href}
                className={`shrink-0 rounded-full border px-3 py-1 text-[11px] font-medium whitespace-nowrap backdrop-blur-sm transition ${
                  active
                    ? "border-white bg-white text-black"
                    : "border-white/30 bg-black/35 text-neutral-100 hover:border-white/60"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          className="border-t border-white/10 bg-[#141414] px-4 py-2.5 md:hidden"
          aria-label="Mobile Heartflix navigation"
        >
          <div className="flex flex-col space-y-0.5">
            {NAV_LINKS.map((item) => {
              const active = isLinkActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded px-3 py-2.5 text-sm transition ${
                    active
                      ? "bg-white/10 font-bold text-white"
                      : "text-neutral-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                  {item.href === "/watch/my-list" && myList.length > 0
                    ? ` (${myList.length})`
                    : ""}
                </Link>
              );
            })}
            <Link
              href="/watch/search"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded px-3 py-2.5 text-sm text-neutral-300 transition hover:bg-white/5 hover:text-white"
            >
              Search Catalog
            </Link>
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="mt-1.5 flex items-center gap-2 border-t border-white/10 px-3 pt-3 pb-2 text-xs font-medium text-neutral-400 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to H2H UNIVERSE
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
