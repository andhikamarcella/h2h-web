import type { Metadata } from "next";
import { MusicExplorer } from "@/components/music/MusicExplorer";
import { TrophyRoomSection } from "@/components/achievements/TrophyRoomSection";
import { PageHeaderBanner } from "@/components/ui/PageHeaderBanner";

export const metadata: Metadata = {
  title: "Music & Discography",
  description:
    "Explore Hearts2Hearts' complete verified discography from 'The Chase' and 'STYLE' to 'FOCUS', 'RUDE!', 'Lemon Tang', and 'ICONIC HEART'.",
};

export default function MusicPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
      <PageHeaderBanner kind="music" />
      <MusicExplorer />
      <TrophyRoomSection />
    </div>
  );
}
