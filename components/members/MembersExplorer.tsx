"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, MessageCircleHeart, Sparkles } from "lucide-react";
import { MEMBERS } from "@/lib/data/members";
import { MemberPortraitArtwork } from "@/components/members/MemberPortraitArtwork";
import { useAppState } from "@/components/providers/AppStateProvider";

export function MembersExplorer() {
  const { favoriteMembers, toggleFavoriteMember } = useAppState();
  const [filter, setFilter] = useState<"All" | "Vocalists" | "Dancers" | "Favorites">("All");

  const filtered = MEMBERS.filter((m) => {
    if (filter === "Favorites") return favoriteMembers.includes(m.id);
    if (filter === "Vocalists")
      return m.positions.some((p) => p.toLowerCase().includes("vocal"));
    if (filter === "Dancers")
      return m.positions.some((p) => p.toLowerCase().includes("dancer"));
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["All", "Vocalists", "Dancers", "Favorites"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                filter === tab
                  ? "glossy-btn text-white"
                  : "glass-pill text-[#162442] hover:bg-white"
              }`}
            >
              {tab}
              {tab === "Favorites" && ` (${favoriteMembers.length})`}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-slate-600">
          Showing {filtered.length} of {MEMBERS.length} Hearts2Hearts members
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-[2rem] p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-pink-400" />
          <h3 className="font-display mt-3 text-xl font-bold text-[#162442]">
            No favorite members saved yet
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Tap the heart icon on any member photobook card to save your biases!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((member, idx) => {
            const isFav = favoriteMembers.includes(member.id);
            return (
              <div
                key={member.id}
                style={{ animationDelay: `${idx * 55}ms` }}
                className="glass-card animate-fade-up group flex flex-col justify-between rounded-[2rem] p-4 transition duration-300 hover:-translate-y-1.5 active:scale-[0.99]"
              >
                <div>
                  <div className="relative">
                    <Link href={`/members/${member.slug}`}>
                      <MemberPortraitArtwork member={member} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleFavoriteMember(member.id)}
                      aria-label={isFav ? `Remove ${member.name} from favorites` : `Favorite ${member.name}`}
                      className="glass-pill absolute top-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full transition hover:scale-110 cursor-pointer"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFav ? "fill-pink-500 text-pink-500" : "text-slate-600"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="mt-4 px-1">
                    <div className="flex flex-wrap gap-1.5">
                      {member.positions.slice(0, 3).map((pos) => (
                        <span
                          key={pos}
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${member.badgeClass}`}
                        >
                          {pos}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {member.bio}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 px-1 pt-2">
                  <Link
                    href={`/members/${member.slug}`}
                    className="glossy-btn flex-1 rounded-full py-2 text-center text-xs font-bold"
                  >
                    Open Photobook
                  </Link>
                  <Link
                    href={`/ai?companion=${member.id}`}
                    title={`Chat with ${member.aiCompanion.title}`}
                    className="glass-pill inline-flex items-center justify-center gap-1 rounded-full px-3 py-2 text-xs font-bold text-pink-700 hover:bg-pink-50"
                  >
                    <MessageCircleHeart className="h-3.5 w-3.5" />
                    <Sparkles className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
