"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Heart, Menu, Sparkles, X } from "lucide-react";
import { LANGUAGE_OPTIONS, type SupportedLang } from "@/lib/data/i18n";
import { useAppState } from "@/components/providers/AppStateProvider";
import { H2HLogo } from "@/components/brand/H2HLogo";

export function SiteHeader() {
  const pathname = usePathname();
  const { language, setLanguage, favoriteMembers, t } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname.startsWith("/watch")) return null;

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/watch", label: t.nav.watch, heartflix: true },
    { href: "/members", label: t.nav.members },
    { href: "/music", label: t.nav.music },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/schedule", label: t.nav.schedule },
    { href: "/community", label: t.nav.community },
    { href: "/games", label: t.nav.games },
    { href: "/ai", label: t.nav.ai, highlight: true },
    { href: "/socials", label: t.nav.socials },
    { href: "/merchandise", label: t.nav.merchandise },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-6">
      <div className="mx-auto max-w-7xl rounded-3xl border border-white/95 bg-white/92 px-3.5 py-2 shadow-[0_14px_34px_-12px_rgba(72,134,214,0.3)] backdrop-blur-xl sm:px-5">
        <div className="flex items-center justify-between gap-2">
          {/* Logo */}
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            <div className="relative flex h-9 items-center justify-center rounded-2xl border border-sky-100 bg-gradient-to-br from-white via-sky-50 to-yellow-50 px-2 shadow-xs transition-transform duration-300 group-hover:scale-105">
              <H2HLogo className="h-5 w-auto" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-pink-400 text-[9px] font-bold text-white ring-2 ring-white">
                8
              </span>
            </div>
            <div className="leading-tight">
              <span className="font-display block whitespace-nowrap text-sm font-bold tracking-tight text-[#162442] sm:text-base">
                H2H <span className="text-sky-500">UNIVERSE</span>
              </span>
              <span className="hidden whitespace-nowrap text-[9px] font-semibold tracking-[0.16em] text-slate-500 uppercase 2xl:block">
                Hearts2Hearts · S2U
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav
            aria-label="Primary Navigation"
            className="hidden min-w-0 items-center gap-0.5 xl:flex 2xl:gap-1"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    if (link.href === "/watch" && typeof window !== "undefined") {
                      window.sessionStorage.removeItem("heartflix_intro_played");
                    }
                  }}
                  className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-1 text-[12px] font-semibold transition-all 2xl:px-2.5 2xl:py-1.5 2xl:text-[13px] ${
                    link.heartflix
                      ? "bg-[#e50914] text-white shadow-xs hover:bg-[#c80812]"
                      : link.highlight
                      ? active
                        ? "glossy-pink-btn text-white shadow-sm"
                        : "border border-pink-100 bg-gradient-to-r from-sky-50 via-yellow-50 to-pink-50 text-[#162442] hover:shadow-xs"
                      : active
                      ? "glossy-btn text-white"
                      : "text-slate-700 hover:bg-sky-50 hover:text-sky-600"
                  }`}
                >
                  {link.highlight && <Sparkles className="h-3.5 w-3.5 shrink-0 text-pink-500" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/members"
              title="Saved favorite members"
              className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-full border border-pink-100 bg-pink-50/70 px-2.5 py-1.5 text-xs font-bold text-pink-600 transition hover:bg-pink-100/70"
            >
              <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-500" />
              <span>{favoriteMembers.length}</span>
            </Link>

            <label className="glass-pill inline-flex max-w-[106px] shrink-0 items-center gap-1 rounded-full px-2 py-1.5 text-xs font-semibold text-[#162442] sm:max-w-[126px] sm:px-2.5">
              <Globe className="h-3.5 w-3.5 shrink-0 text-sky-500" />
              <span className="sr-only">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLang)}
                aria-label="Select Language"
                className="w-full truncate bg-transparent text-xs font-semibold text-[#162442] outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.flag} {opt.native}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="glass-pill inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#162442] xl:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="animate-fade-up mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 sm:grid-cols-3 xl:hidden"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => {
                    if (link.href === "/watch" && typeof window !== "undefined") {
                      window.sessionStorage.removeItem("heartflix_intro_played");
                    }
                    setMobileOpen(false);
                  }}
                  className={`flex items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "glossy-btn text-white"
                      : "border border-slate-100 bg-sky-50/50 text-[#162442] hover:bg-white"
                  }`}
                >
                  {link.highlight && <Sparkles className="h-3.5 w-3.5 text-pink-500" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
}
