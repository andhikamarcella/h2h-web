import type { Metadata } from "next";
import { GalleryExplorer } from "@/components/gallery/GalleryExplorer";
import { PageHeaderBanner } from "@/components/ui/PageHeaderBanner";

export const metadata: Metadata = {
  title: "Gallery & Photocards",
  description:
    "Browse official Hearts2Hearts visuals, MV frames, and interactive holographic digital scrapbook photocards.",
};

export default function GalleryPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
      <PageHeaderBanner kind="gallery" />
      <GalleryExplorer />
    </div>
  );
}
