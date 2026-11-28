import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AIChatStudio } from "@/components/ai/AIChatStudio";
import { PageHeaderBanner } from "@/components/ui/PageHeaderBanner";

export const metadata: Metadata = {
  title: "AI Universe",
  description:
    "Chat with the H2H Knowledge Assistant or eight fictional member AI companions powered by Google Gemini with multilingual streaming responses.",
};

export default function AIPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
      <PageHeaderBanner kind="ai" />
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
