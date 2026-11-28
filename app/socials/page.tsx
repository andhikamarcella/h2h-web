"use client";

import React from "react";
import { ExternalLink, Share2 } from "lucide-react";
import { OFFICIAL_DESTINATIONS } from "@/lib/data/socials";
import { FramedMediaPlayer } from "@/components/media/FramedMediaPlayer";
import { useAppState } from "@/components/providers/AppStateProvider";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export default function SocialsPage() {
  const { t } = useAppState();

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
      <div className="glass-card animate-fade-up rounded-[2rem] p-6 sm:rounded-[2.25rem] sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-1 text-xs font-extrabold tracking-widest text-sky-600 uppercase">
          <Share2 className="h-3.5 w-3.5 text-pink-500" />
          {t.footer.socials}
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          {t.pages.socialsTitle}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          {t.pages.socialsDesc}
        </p>
      </div>

      {/* Unified Framed Media Viewer */}
      <RevealOnScroll>
        <FramedMediaPlayer />
      </RevealOnScroll>

      {/* Platform Cards with Official Logos */}
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {OFFICIAL_DESTINATIONS.map((dest, idx) => (
          <RevealOnScroll key={dest.id} delayMs={idx * 40}>
            <a
              href={dest.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card group flex h-full flex-col justify-between rounded-[2rem] p-5 transition duration-300 hover:-translate-y-1.5 active:scale-[0.99]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-white bg-gradient-to-br ${dest.accentGradient} p-2 shadow-sm transition-transform duration-300 group-hover:scale-110`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={dest.logoUrl}
                      alt={`${dest.name} official logo`}
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <span className="glass-pill rounded-full px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                    {dest.category}
                  </span>
                </div>

                <h2 className="font-display mt-4 text-lg font-bold text-[#162442] group-hover:text-sky-600">
                  {dest.name}
                </h2>
                <p className="font-mono truncate text-xs font-semibold text-sky-700">
                  {dest.handle}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{dest.description}</p>
              </div>

              <div className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#162442] group-hover:text-sky-600">
                {t.pages.visitProfile} <ExternalLink className="h-3.5 w-3.5" />
              </div>
            </a>
          </RevealOnScroll>
        ))}
      </section>
    </div>
  );
}
