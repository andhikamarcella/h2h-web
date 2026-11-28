import type { Metadata } from "next";
import { Heart } from "lucide-react";
import { CommunityHub } from "@/components/community/CommunityHub";

export const metadata: Metadata = {
  title: "Community & Updates",
  description:
    "Hearts2Hearts Weverse community portal, live official YouTube updates, and verified comeback announcements.",
};

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 pb-12 sm:px-6">
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-1 text-xs font-extrabold tracking-widest text-emerald-700 uppercase">
          <Heart className="h-3.5 w-3.5 fill-emerald-500 text-emerald-600" />
          Weverse &amp; Live News Feed
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          S2U Community &amp; Live Updates
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Stay synced with real uploads from @hearts2hearts.official, verified official milestones,
          and the Hearts2Hearts Weverse community.
        </p>
      </div>

      <CommunityHub />
    </div>
  );
}
