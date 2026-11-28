"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-4 py-12">
      <div className="glass-card w-full rounded-[2.25rem] p-8 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-amber-500" />
        <h2 className="font-display mt-3 text-2xl font-bold text-[#162442]">
          Something slipped in the H2H Universe
        </h2>
        <p className="mt-2 text-sm text-slate-600">{error.message || "Unexpected error."}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="glossy-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Try Again
          </button>
          <Link
            href="/"
            className="glass-pill rounded-full px-5 py-2.5 text-xs font-bold text-[#162442]"
          >
            Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}
