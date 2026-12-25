import { Suspense } from "react";
import type { Metadata } from "next";
import { MixPlaylistClient } from "@/components/watch/MixPlaylistClient";

export const metadata: Metadata = {
  title: "Shareable Starter Pack Mix · Heartflix",
  description:
    "Create and share a custom Hearts2Hearts playlist on Heartflix directly via URL — no account or database required.",
};

export default function MixPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 pt-28 pb-20 text-sm text-neutral-400">
          Loading mix...
        </div>
      }
    >
      <MixPlaylistClient />
    </Suspense>
  );
}
