import type { Metadata } from "next";
import { ExternalLink, Share2 } from "lucide-react";
import { OFFICIAL_DESTINATIONS } from "@/lib/data/socials";
import { FramedMediaPlayer } from "@/components/media/FramedMediaPlayer";

export const metadata: Metadata = {
  title: "Social Media Hub",
  description:
    "Connect with Hearts2Hearts across Instagram, TikTok, YouTube, X, Facebook, Weverse, and official portals with the H2H Aero Media Deck.",
};

export default function SocialsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 pt-8 pb-12 sm:px-6">
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-1 text-xs font-extrabold tracking-widest text-sky-600 uppercase">
          <Share2 className="h-3.5 w-3.5 text-pink-500" />
          Official Social Destinations
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          Hearts2Hearts Social Media Hub
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Switch seamlessly between YouTube, TikTok, Instagram, and Weverse inside the collectible
          H2H Aero Media Deck or jump directly to every verified official channel.
        </p>
      </div>

      {/* Unified Framed Media Viewer */}
      <FramedMediaPlayer />

      {/* Platform Cards */}
      <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {OFFICIAL_DESTINATIONS.map((dest) => (
          <a
            key={dest.id}
            href={dest.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card group flex flex-col justify-between rounded-[2rem] p-5 transition duration-300 hover:-translate-y-1.5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${dest.accentGradient} text-xs font-extrabold text-white shadow ring-2 ring-white`}
                >
                  {dest.name.slice(0, 2).toUpperCase()}
                </span>
                <span className="glass-pill rounded-full px-2.5 py-0.5 text-[10px] font-bold text-slate-600">
                  {dest.category}
                </span>
              </div>

              <h2 className="font-display mt-4 text-xl font-bold text-[#162442] group-hover:text-sky-600">
                {dest.name}
              </h2>
              <p className="font-mono text-xs font-semibold text-sky-700">{dest.handle}</p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{dest.description}</p>
            </div>

            <div className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-[#162442] group-hover:text-sky-600">
              Visit Official Profile <ExternalLink className="h-3.5 w-3.5" />
            </div>
          </a>
        ))}
      </section>
    </div>
  );
}
