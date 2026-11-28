import React from "react";
import Link from "next/link";
import { ExternalLink, Heart, Sparkles } from "lucide-react";
import { OFFICIAL_DESTINATIONS, OFFICIAL_RESOURCES } from "@/lib/data/socials";

export function SiteFooter() {
  return (
    <footer className="mt-20 px-4 pb-10 sm:px-6">
      <div className="glass-card mx-auto max-w-7xl rounded-[2rem] p-6 sm:p-10">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-300 to-yellow-300 shadow-sm ring-2 ring-white">
                <Heart className="h-5 w-5 fill-white text-white" />
              </div>
              <div>
                <p className="font-display text-lg font-bold text-[#162442]">H2H UNIVERSE</p>
                <p className="text-[11px] font-semibold text-sky-600">S2U FAN DIGITAL WORLD</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              EIGHT HEARTS. ONE UNIVERSE. INFINITE CONNECTIONS. An unofficial, lovingly crafted
              Hearts2Hearts (하츠투하츠) fan universe inspired by Lemon Tang, Frutiger Aero, and
              SMTOWN digital scrapbooks.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-xs font-extrabold tracking-widest text-sky-600 uppercase">
              Explore Universe
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
              <li><Link href="/members" className="hover:text-sky-600">Members</Link></li>
              <li><Link href="/music" className="hover:text-sky-600">Discography</Link></li>
              <li><Link href="/gallery" className="hover:text-sky-600">Gallery</Link></li>
              <li><Link href="/schedule" className="hover:text-sky-600">Schedule</Link></li>
              <li><Link href="/community" className="hover:text-sky-600">Community</Link></li>
              <li><Link href="/ai" className="hover:text-sky-600">AI Companions</Link></li>
              <li><Link href="/socials" className="hover:text-sky-600">Social Hub</Link></li>
              <li><Link href="/merchandise" className="hover:text-sky-600">Merchandise</Link></li>
            </ul>
          </div>

          {/* Official Links */}
          <div>
            <h3 className="text-xs font-extrabold tracking-widest text-sky-600 uppercase">
              Official H2H & SMTOWN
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
              Official Socials
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {OFFICIAL_DESTINATIONS.slice(0, 6).map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill rounded-full px-3 py-1 text-xs font-semibold text-slate-700 transition hover:text-sky-600"
                >
                  {soc.name}
                </a>
              ))}
            </div>
            <div className="mt-4 rounded-2xl border border-amber-200/90 bg-amber-50/85 p-3 text-[11px] leading-relaxed text-amber-900">
              <p className="flex items-center gap-1 font-bold">
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Fan Project & AI Notice
              </p>
              <p className="mt-1">
                Not affiliated with SM Entertainment. Member AI Companions are fictional roleplay
                experiences powered by Google Gemini—not the real members.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
