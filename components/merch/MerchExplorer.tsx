"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  ExternalLink,
  Play,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import { BRAND_COLLABS, MERCH_ITEMS, OFFICIAL_SHOPS } from "@/lib/data/merchandise";
import { useAppState } from "@/components/providers/AppStateProvider";

const CATEGORIES = [
  "All",
  "Albums",
  "Fanlights",
  "Collectibles",
  "Japan Exclusives",
  "Brand Archive",
] as const;

export function MerchExplorer() {
  const { collectionStatus, setCollectionStatus, resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = MERCH_ITEMS.filter(
    (item) => category === "All" || item.category === category
  );

  const ownedCount = MERCH_ITEMS.filter(
    (item) => collectionStatus[`merch:${item.id}`] === "owned"
  ).length;
  const wishlistCount = MERCH_ITEMS.filter(
    (item) => collectionStatus[`merch:${item.id}`] === "wishlist"
  ).length;

  return (
    <div className="space-y-10">
      {/* Official Retailer Directory */}
      <div className="grid gap-5 md:grid-cols-2">
        {OFFICIAL_SHOPS.map((shop) => (
          <a
            key={shop.name}
            href={shop.url}
            target="_blank"
            rel="noopener noreferrer"
            className="glass-card group flex flex-col justify-between rounded-[2rem] p-6 transition hover:-translate-y-1"
          >
            <div>
              <span className="rounded-full bg-yellow-100 px-3 py-1 text-[11px] font-extrabold text-amber-900">
                {shop.region}
              </span>
              <h2 className="font-display mt-3 text-2xl font-bold text-[#162442] group-hover:text-sky-600">
                {shop.name}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">{shop.description}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-sky-600">
              {isId ? "Buka Toko Resmi" : "Open Official Storefront"}{" "}
              <ExternalLink className="h-3.5 w-3.5" />
            </span>
          </a>
        ))}
      </div>

      {/* Category Filter + Collection Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                category === cat
                  ? "glossy-pink-btn"
                  : "glass-pill text-[#162442] hover:bg-white"
              }`}
            >
              {cat === "Brand Archive"
                ? isId
                  ? "Arsip Brand & CF"
                  : "Brand Archive"
                : cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
            ✓ {isId ? "Punya" : "Owned"}: {ownedCount}/{MERCH_ITEMS.length}
          </span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">
            ★ Wishlist: {wishlistCount}
          </span>
        </div>
      </div>

      {/* Brand & Lookbook Archive Tab */}
      {category === "Brand Archive" ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {BRAND_COLLABS.map((collab) => (
            <article
              key={collab.id}
              className={`holo-foil glass-card flex flex-col justify-between rounded-[2rem] border-2 border-white bg-gradient-to-br ${collab.accentGradient} p-5 shadow-sm transition hover:-translate-y-1`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="glass-pill rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-[#162442]">
                    {collab.category}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-600">{collab.year}</span>
                </div>
                <h3 className="font-display mt-3 text-xl font-bold text-[#162442]">
                  {collab.brand}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                  {isId ? collab.description.id : collab.description.en}
                </p>
              </div>
              {collab.bh2ndVideoId && (
                <Link
                  href={`/watch/player/${collab.bh2ndVideoId}`}
                  className="glossy-btn mt-4 inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold"
                >
                  <Play className="h-3.5 w-3.5 fill-white" />
                  {isId ? "Tonton BH2ND di Heartflix" : "Watch BH2ND on Heartflix"}
                </Link>
              )}
            </article>
          ))}
        </div>
      ) : (
        /* Merch Grid with Owned / Wishlist Checklist */
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const key = `merch:${item.id}`;
            const status = collectionStatus[key];
            return (
              <article
                key={item.id}
                className="glass-card flex flex-col justify-between rounded-[2rem] p-5 transition duration-300 hover:-translate-y-1.5"
              >
                <div>
                  <div
                    className={`holo-foil relative overflow-hidden rounded-[1.5rem] border-2 border-white bg-gradient-to-br ${item.accentGradient} p-4 shadow-sm`}
                  >
                    <span className="glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-[#162442]">
                      <Sparkles className="h-3 w-3 text-amber-500" />
                      {item.badgeText}
                    </span>

                    {item.previewImage ? (
                      <div className="relative mt-3 aspect-video overflow-hidden rounded-xl border border-white">
                        <Image
                          src={item.previewImage}
                          alt={item.name}
                          fill
                          unoptimized
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="mt-3 flex aspect-video flex-col items-center justify-center rounded-xl border border-white/80 bg-white/55 text-center">
                        <ShoppingBag className="h-10 w-10 text-sky-500" />
                        <span className="font-display mt-2 text-xs font-bold text-[#162442]">
                          {item.storeName}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4">
                    <p className="text-[11px] font-extrabold tracking-wider text-sky-600 uppercase">
                      {item.category} · {item.storeName}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-bold text-[#162442]">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.description}
                    </p>

                    <ul className="mt-3 space-y-1">
                      {item.verifiedSpecs.map((spec) => (
                        <li
                          key={spec}
                          className="rounded-xl border border-white bg-white/75 px-3 py-1 text-[11px] font-semibold text-slate-700"
                        >
                          • {spec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-5 space-y-2 pt-2">
                  {/* Personal Owned / Wishlist Tracker */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCollectionStatus(key, "owned")}
                      className={`inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        status === "owned"
                          ? "bg-emerald-500 text-white shadow-xs"
                          : "border border-emerald-200 bg-emerald-50/70 text-emerald-800 hover:bg-emerald-100"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                      {isId ? "Punya" : "Owned"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCollectionStatus(key, "wishlist")}
                      className={`inline-flex items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        status === "wishlist"
                          ? "bg-amber-400 text-[#162442] shadow-xs"
                          : "border border-amber-200 bg-amber-50/70 text-amber-900 hover:bg-amber-100"
                      }`}
                    >
                      <Star className="h-3 w-3" />
                      Wishlist
                    </button>
                  </div>

                  <a
                    href={item.shopUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glossy-lemon-btn flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold"
                  >
                    {isId ? "Cek di Toko Resmi SMTOWN" : "Check Price & Stock on SMTOWN"}{" "}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
