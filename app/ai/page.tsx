import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { AIChatStudio } from "@/components/ai/AIChatStudio";

export const metadata: Metadata = {
  title: "AI Universe",
  description:
    "Chat with the H2H Knowledge Assistant or eight fictional member AI companions powered by Google Gemini with multilingual streaming responses.",
};

export default function AIPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 pb-12 sm:px-6">
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-3.5 py-1 text-xs font-extrabold tracking-widest text-pink-700 uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          Google Gemini API · Multilingual Streaming
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          H2H AI Companion Studio
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Choose the grounded <strong>H2H Knowledge Assistant</strong> for verified group facts and
          source links, or select any of the <strong>8 Fictional Member AI Companions</strong> for
          warm, age-appropriate conversations in English, Indonesian, Korean, Japanese, Chinese,
          Spanish, or French.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="glass-card rounded-[2rem] p-12 text-center text-sm font-semibold text-slate-600">
            Loading H2H AI Companion Studio...
          </div>
        }
      >
        <AIChatStudio />
      </Suspense>
    </div>
  );
}
