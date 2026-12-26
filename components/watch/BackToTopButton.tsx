"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { useAppState } from "@/components/providers/AppStateProvider";

export function BackToTopButton() {
  const pathname = usePathname();
  const { resolvedLanguage } = useAppState();
  const isId = resolvedLanguage === "id";
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 720);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (
    !visible ||
    pathname.startsWith("/watch/player/") ||
    pathname.startsWith("/watch/shorts")
  ) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={isId ? "Kembali ke atas" : "Back to top"}
      title={isId ? "Kembali ke atas" : "Back to top"}
      className="fixed right-4 bottom-20 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[#181818]/90 text-white shadow-lg transition hover:bg-[#e50914] md:right-6 md:bottom-6"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
