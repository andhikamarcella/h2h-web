"use client";

import React from "react";
import { usePathname } from "next/navigation";

export function FloatingBackdrop() {
  const pathname = usePathname();
  if (pathname.startsWith("/watch")) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Soft Lemon Tang & Sky Aqua Orbs */}
      <div className="animate-float-slow absolute -top-24 -left-20 h-96 w-96 rounded-full bg-gradient-to-br from-yellow-200/60 via-lime-100/40 to-transparent blur-3xl" />
      <div className="animate-float-reverse absolute top-16 -right-24 h-[28rem] w-[28rem] rounded-full bg-gradient-to-br from-sky-300/45 via-cyan-100/35 to-transparent blur-3xl" />
      <div className="animate-float-slow absolute bottom-10 left-1/4 h-80 w-80 rounded-full bg-gradient-to-tr from-pink-200/45 via-purple-100/35 to-transparent blur-3xl" />

      {/* Glossy Frutiger Aero Glass Bubbles */}
      <div className="animate-float-slow absolute top-32 right-[12%] hidden h-16 w-16 rounded-full border border-white/90 bg-gradient-to-br from-white/75 via-sky-200/30 to-yellow-200/35 shadow-lg backdrop-blur-sm md:block" />
      <div className="animate-float-reverse absolute top-[55%] left-[6%] hidden h-12 w-12 rounded-full border border-white/85 bg-gradient-to-br from-white/80 via-pink-200/35 to-sky-100/25 shadow-md backdrop-blur-sm lg:block" />
      <div className="animate-pulse-soft absolute bottom-24 right-[10%] hidden h-20 w-20 rounded-full border border-white/85 bg-gradient-to-br from-white/75 via-yellow-200/40 to-sky-200/30 shadow-lg backdrop-blur-sm md:block" />

      {/* Subtle Floating Hearts & Sparkles */}
      <svg
        className="animate-float-reverse absolute top-44 left-[14%] h-7 w-7 text-sky-400/50"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
      <svg
        className="animate-float-slow absolute bottom-40 left-[8%] h-6 w-6 text-pink-400/50"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
      </svg>
      <svg
        className="animate-pulse-soft absolute top-[38%] right-[6%] h-7 w-7 text-yellow-400/60"
        viewBox="0 0 24 24"
        fill="currentColor"
      >
        <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" />
      </svg>
    </div>
  );
}
