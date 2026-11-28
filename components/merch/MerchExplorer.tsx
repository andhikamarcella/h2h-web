"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ExternalLink, ShoppingBag, Sparkles } from "lucide-react";
import { MERCH_ITEMS, OFFICIAL_SHOPS } from "@/lib/data/merchandise";

const CATEGORIES = [
  "All",
  "Albums",
  "Fanlights",
  "Collectibles",
  "Japan Exclusives",
] as const;

export function MerchExplorer() {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");

  const filtered = MERCH_ITEMS.filter(
    (item) => category === "All" || item.category === category
  );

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
              Open Official Storefront <ExternalLink className="h-3.5 w-3.5" />
            </span>
          </a>
        ))}
      </div>

      {/* Category Filter */}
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
              {cat}
            </button>
          ))}
        </div>
        <p className="text-xs font-semibold text-slate-600">
          Discovery showcase only — all purchases redirect to official SMTOWN retailers.
        </p>
      </div>

      {/* Merch Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => (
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
                <h3 className="font-display mt-1 text-xl font-bold text-[#162442]">{item.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.description}</p>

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

            <div className="mt-5 pt-2">
              <a
                href={item.shopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glossy-lemon-btn flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold"
              >
                Check Price &amp; Stock on SMTOWN <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
