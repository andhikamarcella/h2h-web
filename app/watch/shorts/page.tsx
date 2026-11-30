import React, { Suspense } from "react";
import type { Metadata } from "next";
import { NetflixShortsPlayer } from "@/components/watch/NetflixShortsPlayer";

export const metadata: Metadata = {
  title: "H2H Shorts · Heartflix — Live Vertical Clips",
  description:
    "Watch Hearts2Hearts' newest official YouTube Shorts in a Netflix Fast-Laughs style vertical theater.",
};

export default function WatchShortsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[100dvh] w-full items-center justify-center bg-black text-sm text-neutral-400">
          Loading Heartflix Shorts...
        </div>
      }
    >
      <NetflixShortsPlayer />
    </Suspense>
  );
}
