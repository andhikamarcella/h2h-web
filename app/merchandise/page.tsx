import type { Metadata } from "next";
import { MerchExplorer } from "@/components/merch/MerchExplorer";
import { PageHeaderBanner } from "@/components/ui/PageHeaderBanner";

export const metadata: Metadata = {
  title: "Merchandise Showcase",
  description:
    "Discover official Hearts2Hearts albums, fanlights, photobooks, and Japan collectibles from SMTOWN Global Shop and SMTOWN Official Online Store Japan.",
};

export default function MerchandisePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
      <PageHeaderBanner kind="merchandise" />
      <MerchExplorer />
    </div>
  );
}
