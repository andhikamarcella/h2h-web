import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { MembersExplorer } from "@/components/members/MembersExplorer";

export const metadata: Metadata = {
  title: "Members",
  description:
    "Explore collectible digital photobook profiles for all 8 Hearts2Hearts members: Jiwoo, Carmen, Yuha, Stella, Juun, A-na, Ian, and Ye-on.",
};

export default function MembersPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 pb-10 sm:px-6">
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-1 text-xs font-extrabold tracking-widest text-sky-600 uppercase">
          <Sparkles className="h-3.5 w-3.5 text-yellow-500" />
          Eight Hearts · SM Entertainment
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          Hearts2Hearts Member Photobooks
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Collectible digital photobook cards for Jiwoo, Carmen, Yuha, Stella, Juun, A-na, Ian,
          and Ye-on. Open any member’s profile for verified facts, trivia, featured tracks, and
          their fictional Gemini AI companion.
        </p>
      </div>

      <MembersExplorer />
    </div>
  );
}
