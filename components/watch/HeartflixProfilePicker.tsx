"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";

/* ─── Constants ─────────────────────────────────────────────────────────── */
const PROFILE_STORAGE_KEY = "heartflix_active_profile_v1";
const PICKER_SESSION_KEY = "heartflix_profile_shown_v1";

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface ProfileEntry {
  id: string;
  name: string;
  avatarUrl: string | null;
  isGuest: boolean;
}

/* ─── Shuffle helper (Fisher-Yates) ─────────────────────────────────────── */
function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ─── Single profile card ───────────────────────────────────────────────── */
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
      onClick={() => onSelect(profile.id)}
      className="group flex flex-col items-center gap-2 focus:outline-none"
      aria-label={`Select ${profile.name} profile`}
    >
      {/* Avatar */}
      <div
        className="
          relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-md overflow-hidden
          border-2 border-transparent
          group-hover:border-white group-focus-visible:border-white
          transition-all duration-200
          group-hover:scale-105 group-focus-visible:scale-105
          shadow-lg
        "
      >
        {profile.isGuest || imgErr || !profile.avatarUrl ? (
          /* Guest / fallback: Netflix-red gradient with S2U monogram */
          <div
            className="w-full h-full flex items-center justify-center text-white font-bold text-xl sm:text-2xl select-none"
            style={{
              background: "linear-gradient(135deg,#e50914 0%,#b81d24 50%,#831010 100%)",
            }}
          >
            S2U
          </div>
        ) : (
          <Image
            src={profile.avatarUrl}
            alt={profile.name}
            fill
            sizes="(max-width:640px)80px,(max-width:768px)96px,112px"
            className="object-cover object-top"
            unoptimized
            onError={() => setImgErr(true)}
          />
        )}

        {/* Hover tint overlay */}
        <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-200 pointer-events-none" />
      </div>

      {/* Name */}
      <span className="text-[#808080] group-hover:text-white group-focus-visible:text-white text-sm sm:text-base font-medium transition-colors duration-200 tracking-wide">
        {profile.name}
      </span>
    </button>
  );
}

/* ─── Manage Profiles pill ──────────────────────────────────────────────── */
function ManageButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="
        mt-6 px-6 py-2 border border-[#808080] text-[#808080]
        hover:border-white hover:text-white
        text-sm tracking-widest uppercase font-medium
        transition-colors duration-200 rounded-sm
      "
    >
      Manage Profiles
    </button>
  );
}

/* ─── Main HeartflixProfilePicker ───────────────────────────────────────── */
export interface HeartflixProfilePickerProps {
  /** Force the picker open (e.g. from "Switch Profile" button) */
  forceOpen?: boolean;
  /** Called once user has picked or dismissed */
  onDismiss?: () => void;
}

export function HeartflixProfilePicker({
  forceOpen = false,
  onDismiss,
}: HeartflixProfilePickerProps) {
  const [visible, setVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);

  /* Build the shuffled profile list once per mount */
  const profiles = useMemo<ProfileEntry[]>(() => {
    const members = shuffleArray(WATCH_CAST_MEMBERS).map(
      (m): ProfileEntry => ({
        id: m.id,
        name: m.name,
        avatarUrl: m.fandomPortraitUrl ?? null,
        isGuest: false,
      })
    );
    // Guest card always last
    const guest: ProfileEntry = {
      id: "s2u",
      name: "Guest",
      avatarUrl: null,
      isGuest: true,
    };
    return [...members, guest];
  }, []);

  /* Determine whether to show on mount */
  useEffect(() => {
    if (forceOpen) {
      setVisible(true);
      return;
    }
    if (typeof window === "undefined") return;
    const alreadyPicked = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    const shownThisSession = window.sessionStorage.getItem(PICKER_SESSION_KEY);
    if (!alreadyPicked || alreadyPicked === "null") {
      // First-ever visit: show picker
      setVisible(true);
      window.sessionStorage.setItem(PICKER_SESSION_KEY, "1");
    } else if (!shownThisSession) {
      // Profile is set, but we haven't shown the picker this session →
      // skip the picker, just mark session done
      window.sessionStorage.setItem(PICKER_SESSION_KEY, "1");
    }
  }, [forceOpen]);

  const dismiss = useCallback(
    (profileId?: string) => {
      if (profileId) {
        window.localStorage.setItem(PROFILE_STORAGE_KEY, profileId);
      }
      setExiting(true);
      window.setTimeout(() => {
        setVisible(false);
        setExiting(false);
        onDismiss?.();
      }, 400);
    },
    [onDismiss]
  );

  const handleSelect = useCallback(
    (id: string) => {
      dismiss(id);
    },
    [dismiss]
  );

  /* Keyboard escape to dismiss if profile was already set */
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

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="Who's watching?"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        backgroundColor: "#141414",
        animation: exiting
          ? "hfpp-fade-out 0.4s ease forwards"
          : "hfpp-fade-in 0.35s ease forwards",
      }}
    >
      {/* ── Keyframe styles injected inline ── */}
      <style>{`
        @keyframes hfpp-fade-in {
          from { opacity: 0; transform: scale(0.97); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes hfpp-fade-out {
          from { opacity: 1; transform: scale(1); }
          to   { opacity: 0; transform: scale(1.03); }
        }
        @keyframes hfpp-card-in {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* ── Heartflix logo ── */}
      <div className="mb-8 sm:mb-12 select-none">
        <svg
          viewBox="0 0 120 32"
          className="h-8 sm:h-10 w-auto"
          aria-label="Heartflix"
          fill="none"
        >
          {/* H letterform in Netflix red */}
          <text
            x="0"
            y="26"
            fontFamily="'Bebas Neue', 'Arial Black', sans-serif"
            fontSize="30"
            fill="#e50914"
            letterSpacing="1"
          >
            HEARTFLIX
          </text>
        </svg>
      </div>

      {/* ── Title ── */}
      <h1
        className="text-white text-3xl sm:text-4xl md:text-5xl font-light tracking-wide mb-8 sm:mb-12 select-none"
        style={{ fontFamily: "var(--font-netflix-sans, sans-serif)" }}
      >
        Who&apos;s watching?
      </h1>

      {/* ── Profile grid ── */}
      <div
        className="flex flex-wrap justify-center gap-4 sm:gap-6 md:gap-8 max-w-2xl px-4"
        style={{ animation: "hfpp-card-in 0.4s ease 0.1s both" }}
      >
        {profiles.map((p, i) => (
          <div
            key={p.id}
            style={{
              animation: `hfpp-card-in 0.35s ease ${0.08 + i * 0.04}s both`,
            }}
          >
            <ProfileCard profile={p} onSelect={handleSelect} />
          </div>
        ))}
      </div>

      {/* ── Manage / dismiss if profile already set ── */}
      <ManageButton
        onClick={() => {
          const existing = window.localStorage.getItem(PROFILE_STORAGE_KEY);
          if (existing && existing !== "null") dismiss();
        }}
      />
    </div>
  );
}

/* ─── Convenience re-export of storage key ─────────────────────────────── */
export { PROFILE_STORAGE_KEY, PICKER_SESSION_KEY };
