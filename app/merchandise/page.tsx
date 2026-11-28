import type { Metadata } from "next";
import { ShoppingBag } from "lucide-react";
import { MerchExplorer } from "@/components/merch/MerchExplorer";

export const metadata: Metadata = {
  title: "Merchandise Showcase",
  description:
    "Discover official Hearts2Hearts albums, fanlights, photobooks, and Japan collectibles from SMTOWN Global Shop and SMTOWN Official Online Store Japan.",
};

export default function MerchandisePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 pb-12 sm:px-6">
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-1 text-xs font-extrabold tracking-widest text-amber-700 uppercase">
          <ShoppingBag className="h-3.5 w-3.5 text-amber-500" />
          SMTOWN Official Discovery Showcase
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          Official Albums &amp; Collectibles
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Browse verified Hearts2Hearts albums, photobooks, and official fanlight goods. Live
          pricing and stock are checked directly on the official SMTOWN Global and Japan stores.
        </p>
      </div>

      <MerchExplorer />
    </div>
  );
}
