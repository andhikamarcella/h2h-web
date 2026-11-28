"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Heart, Menu, Sparkles, X } from "lucide-react";
import { LANGUAGE_OPTIONS, UI_TRANSLATIONS, type SupportedLang } from "@/lib/data/i18n";
import { useAppState } from "@/components/providers/AppStateProvider";
import { H2HLogo } from "@/components/brand/H2HLogo";

export function SiteHeader() {
  const pathname = usePathname();
  const { language, setLanguage, favoriteMembers } = useAppState();
  const [mobileOpen, setMobileOpen] = useState(false);

  const t = UI_TRANSLATIONS[language]?.nav ?? UI_TRANSLATIONS.en.nav;

  const navLinks = [
    { href: "/", label: t.home },
    { href: "/members", label: t.members },
    { href: "/music", label: t.music },
    { href: "/gallery", label: t.gallery },
    { href: "/schedule", label: t.schedule },
    { href: "/community", label: t.community },
    { href: "/ai", label: t.ai, highlight: true },
    { href: "/socials", label: t.socials },
    { href: "/merchandise", label: t.merchandise },
  ];

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <div className="glass-card mx-auto max-w-7xl rounded-3xl px-4 py-2.5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            <div className="relative flex h-10 items-center justify-center rounded-2xl border border-white/95 bg-gradient-to-br from-white via-sky-50 to-yellow-50 px-2.5 shadow-sm transition-transform duration-300 group-hover:scale-105">
              <H2HLogo className="h-6 w-auto" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-pink-400 text-[9px] font-bold text-white ring-2 ring-white">
                8
              </span>
            </div>
            <div className="leading-tight">
              <span className="font-display block text-base font-bold tracking-tight text-[#162442] sm:text-lg">
                H2H <span className="text-sky-500">UNIVERSE</span>
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.18em] text-slate-500 uppercase">
                Hearts2Hearts · S2U
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 xl:flex">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all ${
                    link.highlight
                      ? active
                        ? "glossy-pink-btn text-white shadow-sm"
                        : "bg-gradient-to-r from-sky-100 via-yellow-100 to-pink-100 text-[#162442] border border-white hover:shadow-sm"
                      : active
                      ? "glossy-btn text-white"
                      : "text-slate-700 hover:bg-white/80 hover:text-sky-600"
                  }`}
                >
                  {link.highlight && <Sparkles className="h-3.5 w-3.5 text-pink-500" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Favorites badge */}
            <Link
              href="/members"
              title="Saved favorite members"
              className="hidden sm:inline-flex items-center gap-1 rounded-full border border-white bg-white/80 px-2.5 py-1.5 text-xs font-bold text-pink-600 shadow-xs transition hover:bg-pink-50"
            >
              <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-500" />
              <span>{favoriteMembers.length}</span>
            </Link>

            {/* Language Selector */}
            <label className="glass-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-[#162442]">
              <Globe className="h-3.5 w-3.5 text-sky-500 shrink-0" />
              <span className="sr-only">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedLang)}
                aria-label="Select Language"
                className="bg-transparent text-xs font-semibold text-[#162442] outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.flag} {opt.native}
                  </option>
                ))}
              </select>
            </label>

            {/* Mobile Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="glass-pill inline-flex h-9 w-9 items-center justify-center rounded-full text-[#162442] xl:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="animate-fade-up mt-3 grid grid-cols-2 gap-2 border-t border-white/80 pt-3 sm:grid-cols-3 xl:hidden"
          >
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-center gap-1.5 rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "glossy-btn text-white"
                      : "border border-white/90 bg-white/75 text-[#162442] hover:bg-white"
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
