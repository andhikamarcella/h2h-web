"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";
import { HeartflixLogo } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";

export const PROFILE_STORAGE_KEY = "heartflix_active_profile_v1";
export const PICKER_SESSION_KEY = "heartflix_profile_shown_v1";

interface ProfileEntry {
  id: string;
  name: string;
  avatarUrl: string | null;
  isGuest: boolean;
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Classic Netflix minimalist smiley SVG inside the Guest (S2U) square tile.
 */
function NetflixSmileAvatar() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center select-none"
      style={{
        background:
          "linear-gradient(155deg, #e50914 0%, #b81d24 55%, #7a0a10 100%)",
      }}
    >
      <svg viewBox="0 0 80 80" className="h-[72%] w-[72%]" aria-hidden="true">
        <circle cx="26" cy="31" r="5" fill="#ffffff" />
        <circle cx="54" cy="31" r="5" fill="#ffffff" />
        <path
          d="M21 47 Q40 62 59 47"
          fill="none"
          stroke="#ffffff"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
      <span className="-mt-1 text-[9px] font-black tracking-[0.18em] text-white/90 uppercase">
        S2U
      </span>
    </div>
  );
}

function ProfileCard({
  profile,
  onSelect,
}: {
  profile: ProfileEntry;
  onSelect: (id: string) => void;
}) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(profile.id)}
      className="group flex cursor-pointer flex-col items-center gap-2 focus:outline-none sm:gap-3"
      aria-label={`Select ${profile.name} profile`}
    >
      <div className="relative h-[86px] w-[86px] overflow-hidden rounded-[4px] bg-[#222222] ring-0 transition-transform duration-150 group-hover:ring-[3px] group-hover:ring-[#e5e5e5] group-focus-visible:ring-[3px] group-focus-visible:ring-white active:scale-95 sm:h-28 sm:w-28 md:h-[136px] md:w-[136px]">
        {profile.isGuest || imgErr || !profile.avatarUrl ? (
          <NetflixSmileAvatar />
        ) : (
          <img
            src={profile.avatarUrl}
            alt={profile.name}
            referrerPolicy="no-referrer"
            decoding="async"
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover object-top"
          />
        )}
      </div>

      <span className="max-w-[92px] truncate text-[13px] font-normal text-[#808080] transition-colors duration-150 group-hover:text-white group-focus-visible:text-white sm:max-w-[136px] sm:text-base md:text-lg">
        {profile.name}
      </span>
    </button>
  );
}

export interface HeartflixProfilePickerProps {
  forceOpen?: boolean;
  onDismiss?: () => void;
}

export function HeartflixProfilePicker({
  forceOpen = false,
  onDismiss,
}: HeartflixProfilePickerProps) {
  const { selectProfile } = useWatch();
  const [firstVisitVisible, setFirstVisitVisible] = useState(false);
  const [exiting, setExiting] = useState(false);

  // Shuffled once on mount; re-shuffled whenever picker opens if user forces open
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const visible = forceOpen || firstVisitVisible;

  const profiles = useMemo<ProfileEntry[]>(() => {
    void shuffleSeed;
    const members = shuffleArray(WATCH_CAST_MEMBERS).map(
      (m): ProfileEntry => ({
        id: m.id,
        name: m.name,
        avatarUrl: m.fandomPortraitUrl ?? null,
        isGuest: false,
      }),
    );
    const guest: ProfileEntry = {
      id: "s2u",
      name: "Guest",
      avatarUrl: null,
      isGuest: true,
    };
    return [...members, guest];
  }, [shuffleSeed]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const alreadyPicked = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!alreadyPicked || alreadyPicked === "null") {
      const t = window.setTimeout(() => {
        setFirstVisitVisible(true);
        window.sessionStorage.setItem(PICKER_SESSION_KEY, "1");
      }, 0);
      return () => window.clearTimeout(t);
    }
    window.sessionStorage.setItem(PICKER_SESSION_KEY, "1");
  }, []);

  useEffect(() => {
    if (!forceOpen) return;
    const t = window.setTimeout(() => {
      setShuffleSeed((n) => n + 1);
    }, 0);
    return () => window.clearTimeout(t);
  }, [forceOpen]);

  const dismiss = useCallback(
    (profileId?: string) => {
      if (profileId) {
        selectProfile(profileId);
      }
      setExiting(true);
      window.setTimeout(() => {
        setFirstVisitVisible(false);
        setExiting(false);
        onDismiss?.();
      }, 240);
    },
    [onDismiss, selectProfile],
  );

  useEffect(() => {
    if (!visible) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const existing = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (existing && existing !== "null") dismiss();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [visible, dismiss]);

  if (!visible) return null;

  const hasSavedProfile =
    typeof window !== "undefined" &&
    Boolean(window.localStorage.getItem(PROFILE_STORAGE_KEY)) &&
    window.localStorage.getItem(PROFILE_STORAGE_KEY) !== "null";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Who's watching?"
      className={`fixed inset-0 z-[9990] flex flex-col bg-[#141414] transition-opacity duration-200 select-none ${
        exiting ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Top-left authentic Netflix Logo Bar */}
      <header className="flex h-16 shrink-0 items-center px-5 sm:h-[68px] sm:px-12">
        <HeartflixLogo className="h-[22px] w-auto sm:h-[26px]" />
      </header>

      {/* Center Netflix "Who's watching?" Stage */}
      <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-10">
        <h1 className="mb-6 text-center text-[28px] font-normal tracking-normal text-white sm:mb-9 sm:text-[42px] lg:text-[52px]">
          Who&apos;s watching?
        </h1>

        <div className="grid grid-cols-3 justify-items-center gap-x-4 gap-y-5 sm:flex sm:max-w-[920px] sm:flex-wrap sm:justify-center sm:gap-6 md:gap-7">
          {profiles.map((p) => (
            <ProfileCard key={p.id} profile={p} onSelect={dismiss} />
          ))}
        </div>

        {hasSavedProfile && (
          <button
            type="button"
            onClick={() => dismiss()}
            className="mt-9 cursor-pointer border border-[#808080] px-6 py-1.5 text-xs font-normal tracking-[0.18em] text-[#808080] uppercase transition-colors hover:border-white hover:text-white sm:mt-12 sm:text-sm"
          >
            Done
          </button>
        )}
      </main>
    </div>
  );
}
