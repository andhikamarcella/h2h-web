import type { Metadata } from "next";
import { Calendar } from "lucide-react";
import { CalendarExplorer } from "@/components/calendar/CalendarExplorer";

export const metadata: Metadata = {
  title: "Schedule & Calendar",
  description:
    "Hearts2Hearts monthly calendar featuring verified release dates, HEARTS 2 HOUSE tour dates, and all eight member birthdays.",
};

export default function SchedulePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 pt-8 pb-12 sm:px-6">
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white bg-white/85 px-3.5 py-1 text-xs font-extrabold tracking-widest text-sky-600 uppercase">
          <Calendar className="h-3.5 w-3.5 text-sky-500" />
          Inspired by h2hcalendar.com
        </span>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#162442] sm:text-5xl">
          H2H Calendar &amp; Milestones
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-700 sm:text-base">
          Browse verified comeback releases, fanmeeting stops, award milestones, and member
          birthdays—with countdowns and timezone switching.
        </p>
      </div>

      <CalendarExplorer />
    </div>
  );
}
