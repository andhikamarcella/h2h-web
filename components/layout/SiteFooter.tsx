"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, Sparkles } from "lucide-react";
import { OFFICIAL_DESTINATIONS, OFFICIAL_RESOURCES } from "@/lib/data/socials";
import { H2HLogo } from "@/components/brand/H2HLogo";
import { useAppState } from "@/components/providers/AppStateProvider";

export function SiteFooter() {
  const pathname = usePathname();
  const { t } = useAppState();

  if (pathname.startsWith("/watch")) return null;

  return (
    <footer className="mt-20 px-4 pb-10 sm:px-6">
      <div className="glass-card mx-auto max-w-7xl rounded-[2rem] p-6 sm:p-10">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-11 items-center justify-center rounded-2xl border border-white bg-white/95 px-2.5 shadow-sm">
                <H2HLogo className="h-7 w-auto" />
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#162442]">H2H UNIVERSE</p>
                <p className="text-[11px] font-semibold text-sky-600">S2U FAN DIGITAL WORLD</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              {t.home.heroLead}. {t.home.heroDesc}
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-xs font-extrabold tracking-widest text-sky-600 uppercase">
              {t.footer.explore}
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
              <li><Link href="/watch" className="hover:text-sky-600">{t.nav.watch}</Link></li>
              <li><Link href="/members" className="hover:text-sky-600">{t.nav.members}</Link></li>
              <li><Link href="/music" className="hover:text-sky-600">{t.nav.music}</Link></li>
              <li><Link href="/gallery" className="hover:text-sky-600">{t.nav.gallery}</Link></li>
              <li><Link href="/schedule" className="hover:text-sky-600">{t.nav.schedule}</Link></li>
              <li><Link href="/community" className="hover:text-sky-600">{t.nav.community}</Link></li>
              <li><Link href="/games" className="hover:text-sky-600">{t.nav.games}</Link></li>
              <li><Link href="/ai" className="hover:text-sky-600">{t.nav.ai}</Link></li>
              <li><Link href="/socials" className="hover:text-sky-600">{t.nav.socials}</Link></li>
              <li><Link href="/merchandise" className="hover:text-sky-600">{t.nav.merchandise}</Link></li>
            </ul>
          </div>

          {/* Official Links */}
          <div>
            <h3 className="text-xs font-extrabold tracking-widest text-sky-600 uppercase">
              {t.footer.official}
            </h3>
            <ul className="mt-3 space-y-2 text-xs font-medium text-slate-700">
              {OFFICIAL_RESOURCES.slice(0, 6).map((res) => (
                <li key={res.url}>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-sky-600"
                  >
                    {res.label}
                    <ExternalLink className="h-3 w-3 opacity-60" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Socials & AI Notice */}
          <div>
            <h3 className="text-xs font-extrabold tracking-widest text-sky-600 uppercase">
              {t.footer.socials}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {OFFICIAL_DESTINATIONS.slice(0, 6).map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-slate-700 transition hover:text-sky-600"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={soc.logoUrl} alt="" className="h-3.5 w-3.5 object-contain" />
                  {soc.name}
                </a>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-amber-200/90 bg-amber-50/85 p-3 text-[11px] leading-relaxed text-amber-900">
              <p className="flex items-center gap-1 font-bold">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                {t.footer.disclaimerTitle}
              </p>
              <p className="mt-1">{t.footer.disclaimerBody}</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
