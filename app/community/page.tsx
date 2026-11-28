import type { Metadata } from "next";
import { CommunityHub } from "@/components/community/CommunityHub";
import { PageHeaderBanner } from "@/components/ui/PageHeaderBanner";

export const metadata: Metadata = {
  title: "Community & Updates",
  description:
    "Hearts2Hearts Weverse community portal, live official YouTube updates, and verified comeback announcements.",
};

export default function CommunityPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
      <PageHeaderBanner kind="community" />
      <CommunityHub />
    </div>
  );
}
