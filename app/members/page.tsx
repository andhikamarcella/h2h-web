import type { Metadata } from "next";
import { MembersExplorer } from "@/components/members/MembersExplorer";
import { PageHeaderBanner } from "@/components/ui/PageHeaderBanner";

export const metadata: Metadata = {
  title: "Members",
  description:
    "Explore collectible digital photobook profiles for all 8 Hearts2Hearts members: Jiwoo, Carmen, Yuha, Stella, Juun, A-na, Ian, and Ye-on.",
};

export default function MembersPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-10 sm:px-6 sm:pt-8">
      <PageHeaderBanner kind="members" />
      <MembersExplorer />
    </div>
  );
}
