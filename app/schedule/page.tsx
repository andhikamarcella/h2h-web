import type { Metadata } from "next";
import { CalendarExplorer } from "@/components/calendar/CalendarExplorer";
import { PageHeaderBanner } from "@/components/ui/PageHeaderBanner";

export const metadata: Metadata = {
  title: "Schedule & Calendar",
  description:
    "Hearts2Hearts monthly calendar featuring verified release dates, HEARTS 2 HOUSE tour dates, and all eight member birthdays.",
};

export default function SchedulePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-6 pb-12 sm:px-6 sm:pt-8">
      <PageHeaderBanner kind="schedule" />
      <CalendarExplorer />
    </div>
  );
}
