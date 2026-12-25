"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  Music2,
  Sparkles,
  X,
} from "lucide-react";
import { SCHEDULE_EVENTS, type EventType, type ScheduleEvent } from "@/lib/data/schedule";
import { useAppState } from "@/components/providers/AppStateProvider";

const EVENT_TYPES: ("All" | EventType)[] = [
  "All",
  "Release",
  "Birthday",
  "Concert / Tour",
  "Award / Milestone",
];

const TYPE_BADGE: Record<EventType, string> = {
  Release: "bg-yellow-100 text-amber-900 border-yellow-200",
  Birthday: "bg-pink-100 text-pink-800 border-pink-200",
  "Concert / Tour": "bg-sky-100 text-sky-800 border-sky-200",
  "Award / Milestone": "bg-violet-100 text-violet-800 border-violet-200",
};

export function CalendarExplorer() {
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const [currentMonth, setCurrentMonth] = useState(() => new Date(2026, 11, 1)); // Dec 2026 (Juun & A-na birthdays!)
  const [typeFilter, setTypeFilter] = useState<"All" | EventType>("All");
  const [useKst, setUseKst] = useState(false);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [localTz, setLocalTz] = useState<string>("Local");
  const [selectedTour, setSelectedTour] = useState<ScheduleEvent | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setNowMs(Date.now());
      try {
        setLocalTz(Intl.DateTimeFormat().resolvedOptions().timeZone || "Local");
      } catch {
        setLocalTz("Local");
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const filteredEvents = useMemo(
    () =>
      SCHEDULE_EVENTS.filter((e) => typeFilter === "All" || e.type === typeFilter).sort((a, b) =>
        a.date.localeCompare(b.date)
      ),
    [typeFilter]
  );

  // Upcoming events relative to today
  const upcomingEvents = useMemo(() => {
    const todayIso = nowMs ? new Date(nowMs).toISOString().slice(0, 10) : "2026-11-29";
    return filteredEvents.filter((e) => e.date >= todayIso);
  }, [filteredEvents, nowMs]);

  const nextMilestone = upcomingEvents[0] ?? filteredEvents[filteredEvents.length - 1];
  const daysUntilNext = useMemo(() => {
    if (!nextMilestone || nowMs === null) return null;
    const diff = new Date(nextMilestone.date).getTime() - nowMs;
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  }, [nextMilestone, nowMs]);

  // Calendar grid for currentMonth
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = new Date(year, month, 1).getDay();
  const monthLabel = currentMonth.toLocaleString("en-US", { month: "long", year: "numeric" });

  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const mmPrefix = String(month + 1).padStart(2, "0");

  const getEventsForDay = (day: number) => {
    const dd = String(day).padStart(2, "0");
    const exactDate = `${monthPrefix}-${dd}`;
    const mmdd = `${mmPrefix}-${dd}`;
    return filteredEvents.filter(
      (ev) => ev.date === exactDate || (ev.type === "Birthday" && ev.monthDay === mmdd)
    );
  };

  return (
    <div className="space-y-8">
      {/* Countdown Banner + Timezone */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="glass-card rounded-[2rem] p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3 py-1 text-[11px] font-extrabold text-pink-800">
                <Sparkles className="h-3.5 w-3.5" />
                NEXT UPCOMING MILESTONE
              </span>
              {nextMilestone && (
                <>
                  <h2 className="font-display mt-2 text-2xl font-bold text-[#162442]">
                    {nextMilestone.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600">{nextMilestone.description}</p>
                </>
              )}
            </div>

            {daysUntilNext !== null && (
              <div className="rounded-3xl border-2 border-white bg-gradient-to-br from-yellow-100 to-sky-100 px-5 py-3 text-center shadow-sm">
                <p className="font-display text-3xl font-bold text-[#162442]">{daysUntilNext}</p>
                <p className="text-[10px] font-extrabold tracking-widest text-sky-700 uppercase">
                  Days Away
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="glass-card flex flex-col justify-between rounded-[2rem] p-6 lg:col-span-4">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-extrabold text-sky-600 uppercase">
              <Clock className="h-3.5 w-3.5" /> Timezone Reference
            </p>
            <p className="mt-1.5 text-sm font-bold text-[#162442]">
              {useKst ? "Asia/Seoul (KST · UTC+9)" : `${localTz} (Your Local Time)`}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              All verified dates match official SMTOWN / h2hcalendar.com logs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setUseKst((v) => !v)}
            className="glass-pill mt-4 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white cursor-pointer"
          >
            Switch to {useKst ? "Local Timezone" : "KST (Seoul)"}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {EVENT_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                typeFilter === t
                  ? "glossy-btn text-white"
                  : "glass-pill text-[#162442] hover:bg-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <a
          href="https://h2hcalendar.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-sky-700"
        >
          Live Tracker at h2hcalendar.com <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Monthly Calendar Grid */}
      <div className="glass-card rounded-[2.25rem] p-5 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display flex items-center gap-2 text-2xl font-bold text-[#162442]">
            <CalendarIcon className="h-5 w-5 text-sky-500" />
            {monthLabel}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
              aria-label="Previous month"
              className="glass-pill flex h-9 w-9 items-center justify-center rounded-full cursor-pointer hover:bg-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date(2026, 11, 1))}
              className="glass-pill rounded-full px-3 py-1.5 text-xs font-bold text-[#162442] cursor-pointer hover:bg-white"
            >
              Current
            </button>
            <button
              type="button"
              onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="glass-pill flex h-9 w-9 items-center justify-center rounded-full cursor-pointer hover:bg-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-extrabold text-slate-500 uppercase">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="py-2">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstWeekday }).map((_, idx) => (
            <div key={`empty-${idx}`} className="min-h-[76px] rounded-2xl bg-white/30" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const dayEvents = getEventsForDay(day);
            return (
              <div
                key={day}
                className={`min-h-[64px] min-w-0 overflow-hidden rounded-xl border p-1 sm:min-h-[76px] sm:rounded-2xl sm:p-2 transition ${
                  dayEvents.length > 0
                    ? "border-sky-200 bg-white/90 shadow-xs"
                    : "border-white/80 bg-white/55"
                }`}
              >
                <span className="font-mono text-[10px] font-bold text-slate-700 sm:text-xs">{day}</span>
                <div className="mt-1 space-y-1">
                  {dayEvents.map((ev) => (
                    <a
                      key={ev.id}
                      href={ev.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={ev.title}
                      className={`block truncate rounded-lg border px-1.5 py-0.5 text-[10px] font-bold ${TYPE_BADGE[ev.type]}`}
                    >
                      {ev.title}
                    </a>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full Verified Timeline List */}
      <div className="glass-card rounded-[2.25rem] p-6 sm:p-8">
        <h3 className="font-display text-2xl font-bold text-[#162442]">
          Verified Timeline &amp; Birthdays
        </h3>
        <div className="mt-4 grid gap-3.5 md:grid-cols-2">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-col justify-between rounded-2xl border border-white bg-white/80 p-4 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${TYPE_BADGE[ev.type]}`}
                  >
                    {ev.type}
                  </span>
                  <span className="font-mono text-xs font-bold text-sky-700">
                    {ev.monthDay ? `Annual (${ev.monthDay})` : ev.date}
                  </span>
                </div>
                <h4 className="font-display mt-2 text-base font-bold text-[#162442]">{ev.title}</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {isId && ev.descriptionId ? ev.descriptionId : ev.description}
                </p>
                {ev.location && (
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <MapPin className="h-3 w-3 text-pink-500" /> {ev.location}
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <a
                  href={ev.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:underline"
                >
                  {ev.sourceLabel} <ExternalLink className="h-3 w-3" />
                </a>
                {ev.tourDetail && (
                  <button
                    type="button"
                    onClick={() => setSelectedTour(ev)}
                    className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold text-sky-800 transition hover:bg-sky-200 cursor-pointer"
                  >
                    <Music2 className="h-3 w-3" />
                    {isId ? "Setlist & Momen" : "Setlist & Notes"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tour Stop Setlist & Iconic Moment Modal */}
      {selectedTour?.tourDetail && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedTour.title}
          onClick={() => setSelectedTour(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="glass-card relative w-full max-w-lg rounded-[2rem] border-2 border-white bg-white/95 p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="rounded-full bg-sky-100 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-sky-800">
                  {selectedTour.date} · {selectedTour.tourDetail.city}
                </span>
                <h3 className="font-display mt-2 text-xl font-bold text-[#162442]">
                  {selectedTour.title}
                </h3>
                <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-pink-500" />
                  {selectedTour.tourDetail.venue}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTour(null)}
                aria-label="Close tour details"
                className="glass-pill flex h-8 w-8 shrink-0 items-center justify-center rounded-full cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-pink-100 bg-pink-50/80 p-3.5">
              <p className="text-[10px] font-extrabold text-pink-700 uppercase">
                {isId ? "Catatan Momen Ikonik" : "Iconic Moment Note"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-800">
                {isId ? selectedTour.tourDetail.iconicNote.id : selectedTour.tourDetail.iconicNote.en}
              </p>
            </div>

            <div className="mt-4">
              <p className="text-[10px] font-extrabold text-sky-700 uppercase">
                {isId ? "Sorotan Setlist" : "Featured Setlist"}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedTour.tourDetail.setlist.map((song, idx) => (
                  <span
                    key={song}
                    className="rounded-full border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-semibold text-[#162442]"
                  >
                    {idx + 1}. {song}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
