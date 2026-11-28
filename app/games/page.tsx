import type { Metadata } from "next";
import { H2HArcade } from "@/components/games/H2HArcade";
import { PageHeaderBanner } from "@/components/ui/PageHeaderBanner";

export const metadata: Metadata = {
  title: "H2H Arcade Games",
  description:
    "Play Photocard Memory Match, Lemon Tang & Heart Catcher, and S2U Deep Trivia using official Hearts2Hearts assets.",
};

export default function GamesPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
      <PageHeaderBanner kind="games" />
      <H2HArcade />
    </div>
  );
}
