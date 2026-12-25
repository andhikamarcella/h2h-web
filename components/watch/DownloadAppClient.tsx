"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Monitor,
  Smartphone,
  Tv,
} from "lucide-react";
import { HEARTFLIX_DOWNLOADS } from "@/lib/watch/downloads";

export function DownloadAppClient() {
  return (
    <div className="mx-auto max-w-[1040px] px-4 pt-20 pb-20 sm:px-8 md:pt-28">
      <Link
        href="/watch"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <div className="border-b border-white/10 pb-6">
        <p className="text-xs font-semibold tracking-wider text-[#e50914] uppercase">
          Version {HEARTFLIX_DOWNLOADS.version}
        </p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Download Heartflix
        </h1>
        <p className="mt-2 max-w-xl text-sm text-neutral-300 sm:text-base">
          Get the app directly from GitHub. No browser shortcut needed — just
          download, install, and watch.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Android & Google TV APK */}
        <article className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#181818] p-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#e50914]/15 text-[#e50914]">
                <Smartphone className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Android &amp; Google TV
                </h2>
                <p className="text-xs text-neutral-400">
                  APK file · Android 7.0+ · Works on phones, tablets &amp; TV
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-2 text-sm text-neutral-300">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  1
                </span>
                <span>Tap the button below to download the APK.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  2
                </span>
                <span>Open the downloaded file.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  3
                </span>
                <span>
                  Allow &ldquo;Install unknown apps&rdquo; if asked, then tap{" "}
                  <strong className="text-white">Install</strong>.
                </span>
              </li>
            </ol>
          </div>

          <div className="mt-6 space-y-2.5">
            <a
              href={HEARTFLIX_DOWNLOADS.androidApkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded bg-[#e50914] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#f40612] active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              Download APK (Android / TV)
            </a>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-400">
              <Tv className="h-3.5 w-3.5" />
              On Google TV, open this page in TV Browser or Downloader app.
            </p>
          </div>
        </article>

        {/* Windows Installer */}
        <article className="flex flex-col justify-between rounded-lg border border-white/10 bg-[#181818] p-6">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-white/10 text-white">
                <Monitor className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white">Windows PC</h2>
                <p className="text-xs text-neutral-400">
                  Setup Wizard (.exe) · Windows 10 / 11 (64-bit)
                </p>
              </div>
            </div>

            <ol className="mt-5 space-y-2 text-sm text-neutral-300">
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  1
                </span>
                <span>Download the Windows installer (.exe).</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  2
                </span>
                <span>Double-click the file to open setup.</span>
              </li>
              <li className="flex gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white">
                  3
                </span>
                <span>
                  Click <strong className="text-white">Next</strong> until
                  finished, then open <strong className="text-white">Heartflix</strong>.
                </span>
              </li>
            </ol>
          </div>

          <div className="mt-6 space-y-2.5">
            <a
              href={HEARTFLIX_DOWNLOADS.windowsExeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded bg-white px-5 py-3 text-sm font-bold text-black transition hover:bg-neutral-200 active:scale-[0.98]"
            >
              <Download className="h-4 w-4" />
              Download for Windows (.exe)
            </a>
            <p className="text-center text-[11px] text-neutral-400">
              If Windows SmartScreen shows up, click More info &rarr; Run anyway.
            </p>
          </div>
        </article>
      </div>

      {/* GitHub Releases Link */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#141414] px-5 py-4">
        <div className="text-sm text-neutral-300">
          Looking for older versions or source code? All releases are on GitHub.
        </div>
        <a
          href={HEARTFLIX_DOWNLOADS.releasesPageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:border-white hover:bg-white/10"
        >
          Open GitHub Releases
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}
