"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Check,
  ExternalLink,
  Heart,
  ImageIcon,
  Maximize2,
  RotateCw,
  Sparkles,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { GALLERY_ITEMS, type GalleryItem } from "@/lib/data/gallery";
import { MEMBERS } from "@/lib/data/members";
import { MemberPortraitArtwork } from "@/components/members/MemberPortraitArtwork";
import { useAppState } from "@/components/providers/AppStateProvider";

export function GalleryExplorer() {
  const { favoriteGallery, toggleFavoriteGallery, collectionStatus, setCollectionStatus, resolvedLanguage } =
    useAppState();
  const isId = resolvedLanguage === "id";
  const ownedPhotocards = MEMBERS.filter((m) => collectionStatus[`pc:${m.id}`] === "owned").length;
  const wishlistPhotocards = MEMBERS.filter((m) => collectionStatus[`pc:${m.id}`] === "wishlist").length;
  const [eraFilter, setEraFilter] = useState<string>("All");
  const [memberFilter, setMemberFilter] = useState<string>("All");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [zoom, setZoom] = useState(1);
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const eras = ["All", ...Array.from(new Set(GALLERY_ITEMS.map((g) => g.era)))];

  const filteredStills = GALLERY_ITEMS.filter((item) => {
    if (eraFilter !== "All" && item.era !== eraFilter) return false;
    if (memberFilter === "Favorites") return favoriteGallery.includes(item.id);
    if (memberFilter !== "All" && item.member !== memberFilter && item.member !== "Group")
      return false;
    return true;
  });

  const filteredMembers = MEMBERS.filter(
    (m) => memberFilter === "All" || memberFilter === "Favorites" || m.slug === memberFilter
  );

  const toggleFlip = (id: string) => {
    setFlippedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-12">
      {/* Filters */}
      <div className="glass-card rounded-[2rem] p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-sky-600 uppercase">Era:</span>
            {eras.map((era) => (
              <button
                key={era}
                type="button"
                onClick={() => setEraFilter(era)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  eraFilter === era
                    ? "glossy-lemon-btn"
                    : "glass-pill text-[#162442] hover:bg-white"
                }`}
              >
                {era}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-pink-600 uppercase">Filter:</span>
            <select
              value={memberFilter}
              onChange={(e) => setMemberFilter(e.target.value)}
              aria-label="Filter gallery by member"
              className="glass-pill rounded-full px-3.5 py-1.5 text-xs font-bold text-[#162442] outline-none cursor-pointer"
            >
              <option value="All">All Members &amp; Group</option>
              <option value="Favorites">Saved Favorites ({favoriteGallery.length})</option>
              {MEMBERS.map((m) => (
                <option key={m.id} value={m.slug}>
                  {m.emoji} {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Official MV Stills Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[#162442]">
            <ImageIcon className="h-5 w-5 text-sky-500" />
            Official MV &amp; Performance Frames
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Click any frame to open fullscreen lightbox
          </span>
        </div>

        {filteredStills.length === 0 ? (
          <div className="glass-card rounded-[2rem] p-12 text-center">
            <Heart className="mx-auto h-9 w-9 text-pink-400" />
            <p className="font-display mt-3 text-lg font-bold text-[#162442]">
              No matching saved frames
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Try switching filters or tap the heart icon on any gallery card to save it.
            </p>
          </div>
        ) : (
          <div className="columns-1 gap-5 space-y-5 sm:columns-2 lg:columns-3">
            {filteredStills.map((item) => {
              const isFav = favoriteGallery.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="glass-card break-inside-avoid overflow-hidden rounded-[1.75rem] p-3.5 transition hover:-translate-y-1"
                >
                  <div className="relative aspect-video overflow-hidden rounded-2xl border border-white bg-slate-100">
                    {item.imageUrl && (
                      <Image
                        src={item.imageUrl}
                        alt={item.title}
                        fill
                        unoptimized
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover cursor-pointer transition duration-300 hover:scale-105"
                        onClick={() => {
                          setZoom(1);
                          setLightboxItem(item);
                        }}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => toggleFavoriteGallery(item.id)}
                      aria-label={`Favorite ${item.title}`}
                      className="glass-pill absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isFav ? "fill-pink-500 text-pink-500" : "text-slate-600"
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZoom(1);
                        setLightboxItem(item);
                      }}
                      aria-label={`Inspect ${item.title}`}
                      className="glass-pill absolute right-2.5 bottom-2.5 flex h-8 w-8 items-center justify-center rounded-full text-slate-700 cursor-pointer"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 px-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-extrabold text-sky-800">
                        {item.era}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">{item.category}</span>
                    </div>
                    <h3 className="font-display mt-1.5 text-base font-bold text-[#162442]">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-slate-600">{item.caption}</p>
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-sky-600 hover:underline"
                    >
                      {item.sourceLabel} <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Collectible Interactive Photocard Deck */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[#162442]">
              <Sparkles className="h-5 w-5 text-amber-500" />
              Holographic Digital Photocard Collection
            </h2>
            <p className="text-xs text-slate-600">
              {isId
                ? "Ketuk kartu untuk balik & tandai koleksi fisik Punya / Wishlist (tersimpan di perangkat)."
                : "Tap any card to flip it and track your Owned / Wishlist photocard collection."}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
              ✓ {isId ? "Punya" : "Owned"}: {ownedPhotocards}/{MEMBERS.length}
            </span>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">
              ★ Wishlist: {wishlistPhotocards}
            </span>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredMembers.map((member) => {
            const isFlipped = !!flippedCards[member.id];
            const pcKey = `pc:${member.id}`;
            const pcStatus = collectionStatus[pcKey];
            return (
              <div key={member.id} className="space-y-2">
                <div
                  onClick={() => toggleFlip(member.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      toggleFlip(member.id);
                    }
                  }}
                  aria-label={`Flip ${member.name} collectible photocard`}
                  className="cursor-pointer transition-transform duration-300 hover:-translate-y-1.5"
                >
                  {!isFlipped ? (
                    <div className="relative">
                      <MemberPortraitArtwork member={member} />
                      <span className="glass-pill absolute bottom-12 right-4 z-20 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold text-[#162442]">
                        <RotateCw className="h-3 w-3 text-sky-500" /> Flip Card
                      </span>
                    </div>
                  ) : (
                    <div
                      className={`aspect-[3/4] flex flex-col justify-between rounded-[1.75rem] border-2 border-white bg-gradient-to-br ${member.gradientClass} p-5 shadow-lg`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#162442]">
                          S2U COLLECTIBLE #{member.birthMonthDay}
                        </span>
                        <RotateCw className="h-4 w-4 text-sky-700" />
                      </div>

                      <div className="space-y-3 rounded-2xl border border-white bg-white/85 p-4 backdrop-blur-sm">
                        <p className="font-display text-lg font-bold text-[#162442]">
                          {member.emoji} {member.name} ({member.koreanName})
                        </p>
                        <p className="text-xs font-semibold text-sky-700">
                          {member.positions.join(" · ")}
                        </p>
                        <ul className="space-y-1.5 text-xs text-slate-700">
                          {member.trivia.map((t) => (
                            <li key={t}>• {t}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="text-center font-mono text-[10px] font-bold tracking-widest text-slate-600 uppercase">
                        H2H UNIVERSE DIGITAL SCRAPBOOK
                      </div>
                    </div>
                  )}
                </div>

                {/* Owned / Wishlist Photocard Tracker */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCollectionStatus(pcKey, "owned")}
                    className={`inline-flex items-center justify-center gap-1 rounded-full py-1 text-[11px] font-bold transition cursor-pointer ${
                      pcStatus === "owned"
                        ? "bg-emerald-500 text-white shadow-xs"
                        : "border border-white bg-white/80 text-emerald-800 hover:bg-emerald-50"
                    }`}
                  >
                    <Check className="h-3 w-3" /> {isId ? "Punya" : "Owned"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCollectionStatus(pcKey, "wishlist")}
                    className={`inline-flex items-center justify-center gap-1 rounded-full py-1 text-[11px] font-bold transition cursor-pointer ${
                      pcStatus === "wishlist"
                        ? "bg-amber-400 text-[#162442] shadow-xs"
                        : "border border-white bg-white/80 text-amber-900 hover:bg-amber-50"
                    }`}
                  >
                    <Star className="h-3 w-3" /> Wishlist
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="glass-card relative max-w-4xl w-full overflow-hidden rounded-[2rem] bg-white/95 p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#162442]">
                  {lightboxItem.title}
                </h3>
                <p className="text-xs text-slate-500">{lightboxItem.licenseNote}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  aria-label="Zoom out"
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
                  aria-label="Zoom in"
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxItem(null)}
                  aria-label="Close lightbox"
                  className="glass-pill flex h-8 w-8 items-center justify-center rounded-full cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {lightboxItem.imageUrl && (
              <div className="relative aspect-video overflow-auto rounded-2xl bg-slate-900">
                <div
                  className="relative h-full w-full transition-transform duration-200"
                  style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
                >
                  <Image
                    src={lightboxItem.imageUrl}
                    alt={lightboxItem.title}
                    fill
                    unoptimized
                    sizes="90vw"
                    className="object-contain"
                  />
                </div>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-slate-700">{lightboxItem.caption}</p>
              <a
                href={lightboxItem.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-sky-600 hover:underline"
              >
                Watch Official Source <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
