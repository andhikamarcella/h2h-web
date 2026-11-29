import { Suspense } from "react";
import type { Metadata } from "next";
import { WatchSearchClient } from "@/components/watch/WatchSearchClient";

export const metadata: Metadata = {
  title: "Search · Heartflix — H2H UNIVERSE",
  description: "Search Heartflix series, episodes, and Hearts2Hearts vlogs.",
};

export default function WatchSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1480px] px-4 pt-28 text-sm text-neutral-400 sm:px-8 lg:px-12">
          Loading Watch search...
        </div>
      }
    >
      <WatchSearchClient />
    </Suspense>
  );
}
