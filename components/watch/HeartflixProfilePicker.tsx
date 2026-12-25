"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Camera, Pencil, RotateCcw, X } from "lucide-react";
import { WATCH_CAST_MEMBERS } from "@/lib/watch/cast";
import { compressProfilePhotoFile } from "@/lib/watch/profile-storage";
import { HeartflixLogo } from "./HeartflixLogo";
import { useWatch } from "./WatchContext";

export const PROFILE_STORAGE_KEY = "heartflix_active_profile_v1";
export const PICKER_SESSION_KEY = "heartflix_profile_shown_v1";

interface ProfileEntry {
  id: string;
  name: string;
  avatarUrl: string | null;
  isGuest: boolean;
  isCustomAvatar: boolean;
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
  managing,
  onSelect,
}: {
  profile: ProfileEntry;
  managing: boolean;
  onSelect: (profile: ProfileEntry) => void;
}) {
  const [imgErr, setImgErr] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  return (
    <button
      type="button"
      onClick={() => onSelect(profile)}
      className="group flex cursor-pointer flex-col items-center gap-1.5 focus:outline-none sm:gap-2.5"
      aria-label={
        managing
          ? `Edit ${profile.name} profile`
          : `Select ${profile.name} profile`
      }
    >
      <div className="hf-tv-picker-tile relative h-[86px] w-[86px] overflow-hidden rounded-[4px] bg-[#222222] ring-0 transition-transform duration-150 group-hover:ring-[3px] group-hover:ring-[#e5e5e5] group-focus-visible:ring-[3px] group-focus-visible:ring-white active:scale-95 sm:h-28 sm:w-28 md:h-[136px] md:w-[136px]">
        {profile.isGuest || imgErr || !profile.avatarUrl ? (
          <NetflixSmileAvatar />
        ) : (
          <>
            {!imgLoaded && (
              <div
                aria-hidden="true"
                className="hf-skeleton absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#2a1518] via-[#1c1c1c] to-[#141414]"
              >
                <span className="text-lg font-black tracking-wider text-white/75 uppercase sm:text-2xl">
                  {profile.name.slice(0, 2)}
                </span>
              </div>
            )}
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              decoding="async"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgErr(true)}
              className={`h-full w-full object-cover object-top transition-opacity duration-150 ${
                imgLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </>
        )}

        {managing && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/55">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-white shadow-lg sm:h-11 sm:w-11">
              <Pencil className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
          </div>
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
  const pathname = usePathname();
  const { selectProfile, getProfileDisplay, updateCustomProfile } = useWatch();
  const [firstVisitVisible, setFirstVisitVisible] = useState(false);
  const [exiting, setExiting] = useState(false);
  const [managing, setManaging] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [draftAvatar, setDraftAvatar] = useState<string | null>(null);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Shuffled once on mount; re-shuffled whenever picker opens if user forces open
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const visible = forceOpen || (firstVisitVisible && pathname !== "/watch/download");

  const profiles = useMemo<ProfileEntry[]>(() => {
    void shuffleSeed;
    const members = shuffleArray(WATCH_CAST_MEMBERS).map((m) =>
      getProfileDisplay(m.id),
    );
    const guest = getProfileDisplay("s2u");
    return [...members, guest];
  }, [shuffleSeed, getProfileDisplay]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Never block the direct app download page with "Who's watching?"
    if (pathname === "/watch/download") {
      return;
    }
    const alreadyPicked = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!alreadyPicked || alreadyPicked === "null") {
      const t = window.setTimeout(() => {
        setFirstVisitVisible(true);
        window.sessionStorage.setItem(PICKER_SESSION_KEY, "1");
      }, 0);
      return () => window.clearTimeout(t);
    }
    window.sessionStorage.setItem(PICKER_SESSION_KEY, "1");
  }, [pathname]);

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
      setManaging(false);
      setEditingId(null);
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
        if (editingId) {
          setEditingId(null);
          return;
        }
        const existing = window.localStorage.getItem(PROFILE_STORAGE_KEY);
        if (existing && existing !== "null") dismiss();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [visible, editingId, dismiss]);

  if (!visible) return null;

  const hasSavedProfile =
    typeof window !== "undefined" &&
    Boolean(window.localStorage.getItem(PROFILE_STORAGE_KEY)) &&
    window.localStorage.getItem(PROFILE_STORAGE_KEY) !== "null";

  const handleCardSelect = (profile: ProfileEntry) => {
    if (!managing) {
      dismiss(profile.id);
      return;
    }
    setEditingId(profile.id);
    setDraftName(profile.name);
    setDraftAvatar(profile.isCustomAvatar ? profile.avatarUrl : null);
    setPhotoError(null);
  };

  const handlePhotoPicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setSavingPhoto(true);
    setPhotoError(null);
    try {
      const compressed = await compressProfilePhotoFile(file, 320);
      setDraftAvatar(compressed);
    } catch {
      setPhotoError("Could not read this photo. Try a PNG/JPG/WebP image.");
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleSaveProfileEdit = () => {
    if (!editingId) return;
    updateCustomProfile(editingId, {
      name: draftName.trim() || null,
      avatarDataUrl: draftAvatar,
    });
    setEditingId(null);
  };

  const editingCurrent = editingId ? getProfileDisplay(editingId) : null;
  const previewUrl = draftAvatar || (!editingCurrent?.isCustomAvatar ? editingCurrent?.avatarUrl : null);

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
      <header className="hf-tv-picker-header flex h-16 shrink-0 items-center justify-between px-5 sm:h-[68px] sm:px-12">
        <HeartflixLogo className="h-[22px] w-auto sm:h-[26px]" />
      </header>

      {/* Center Netflix "Who's watching?" Stage or Netflix Edit Profile Stage */}
      {editingId ? (
        <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-10">
          <div className="w-full max-w-md border-y border-white/15 py-6">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-normal text-white sm:text-4xl">
                Edit Profile
              </h1>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="rounded-full p-1.5 text-neutral-400 hover:bg-white/10 hover:text-white"
                aria-label="Close edit profile"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-[4px] bg-[#222222] ring-1 ring-white/25">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={draftName || "Profile photo"}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <NetflixSmileAvatar />
                )}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute right-1.5 bottom-1.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/80 text-white ring-1 ring-white/50 transition hover:bg-[#e50914]"
                  aria-label="Choose custom photo from device"
                  title="Upload custom photo from device"
                >
                  <Camera className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoPicked}
                  className="hidden"
                />
              </div>

              <div className="w-full flex-1 space-y-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold tracking-wider text-neutral-400 uppercase">
                    Profile Name
                  </label>
                  <input
                    type="text"
                    value={draftName}
                    maxLength={24}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="Profile name"
                    className="w-full rounded-[3px] border border-white/25 bg-[#333333] px-3 py-2 text-sm text-white placeholder-neutral-400 focus:border-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={savingPhoto}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] bg-white px-3 py-1.5 text-xs font-bold text-black transition hover:bg-neutral-200 disabled:opacity-60"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    {savingPhoto ? "Saving..." : "Upload Photo"}
                  </button>
                  {draftAvatar && (
                    <button
                      type="button"
                      onClick={() => setDraftAvatar(null)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[3px] border border-white/30 px-3 py-1.5 text-xs font-medium text-neutral-200 transition hover:border-white hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset Default
                    </button>
                  )}
                </div>

                <p className="text-[11px] text-neutral-400">
                  Saved only on this device.
                </p>
                {photoError && (
                  <p className="text-xs font-medium text-[#ff6b72]">{photoError}</p>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={handleSaveProfileEdit}
                className="cursor-pointer bg-white px-6 py-2 text-xs font-bold tracking-[0.12em] text-black uppercase transition hover:bg-[#e50914] hover:text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="cursor-pointer border border-[#808080] px-5 py-2 text-xs font-normal tracking-[0.12em] text-[#808080] uppercase transition hover:border-white hover:text-white"
              >
                Cancel
              </button>
            </div>
          </div>
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 pb-6">
          <h1 className="hf-tv-picker-title mb-6 text-center text-[28px] font-normal tracking-normal text-white sm:mb-9 sm:text-[42px] lg:text-[52px]">
            {managing ? "Manage Profiles:" : "Who\u0027s watching?"}
          </h1>

          <div className="grid grid-cols-3 justify-items-center gap-x-4 gap-y-4 sm:flex sm:max-w-[920px] sm:flex-wrap sm:justify-center sm:gap-5 md:gap-6">
            {profiles.map((p) => (
              <ProfileCard
                key={p.id}
                profile={p}
                managing={managing}
                onSelect={handleCardSelect}
              />
            ))}
          </div>

          <div className="hf-tv-picker-actions mt-9 flex flex-wrap items-center justify-center gap-3 sm:mt-12">
            <button
              type="button"
              onClick={() => setManaging((v) => !v)}
              className="cursor-pointer border border-[#808080] px-6 py-1.5 text-xs font-normal tracking-[0.18em] text-[#808080] uppercase transition-colors hover:border-white hover:text-white sm:text-sm"
            >
              {managing ? "Done" : "Manage Profiles"}
            </button>
            {hasSavedProfile && !managing && (
              <button
                type="button"
                onClick={() => dismiss()}
                className="cursor-pointer border border-white/40 bg-white/10 px-6 py-1.5 text-xs font-medium tracking-[0.18em] text-white uppercase transition-colors hover:bg-white hover:text-black sm:text-sm"
              >
                Done
              </button>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
