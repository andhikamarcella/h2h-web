import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { WatchProvider } from "@/components/watch/WatchContext";
import { RatingsProvider } from "@/components/watch/RatingsContext";
import { PwaProvider } from "@/components/watch/PwaManager";
import { WatchNavigation } from "@/components/watch/WatchNavigation";
import { WatchSearchOverlay } from "@/components/watch/WatchSearchOverlay";
import { SeriesInfoModal } from "@/components/watch/SeriesInfoModal";
import { CastProfileModal } from "@/components/watch/CastProfileModal";
import { HoverPreviewPortal } from "@/components/watch/HoverPreviewPortal";
import { MobilePreviewSheet } from "@/components/watch/MobilePreviewSheet";
import { HeartflixIntro } from "@/components/watch/HeartflixIntro";
import { NetflixBottomBar } from "@/components/watch/NetflixBottomBar";
import { HeartflixProfilePickerWrapper } from "@/components/watch/HeartflixProfilePickerWrapper";
import { TvSpatialNavigation } from "@/components/watch/TvSpatialNavigation";
import { FloatingMiniPlayer } from "@/components/watch/FloatingMiniPlayer";
import { KeyboardShortcutsModal } from "@/components/watch/KeyboardShortcutsModal";
import { NetflixSettingsModal } from "@/components/watch/NetflixSettingsModal";
import { BackToTopButton } from "@/components/watch/BackToTopButton";
import { HeartflixFooter } from "@/components/watch/HeartflixFooter";
import "./heartflix.css";

const netflixSans = localFont({
  src: [
    { path: "./fonts/NetflixSans-Light.otf", weight: "300", style: "normal" },
    { path: "./fonts/NetflixSans-Regular.otf", weight: "400", style: "normal" },
    { path: "./fonts/NetflixSans-Medium.otf", weight: "500", style: "normal" },
    { path: "./fonts/NetflixSans-Bold.otf", weight: "700", style: "normal" },
  ],
  variable: "--font-netflix-sans",
  display: "swap",
});

const bitblastSerif = localFont({
  src: [
    { path: "./fonts/BitblastSerif-Regular.otf", weight: "400", style: "normal" },
  ],
  variable: "--font-bitblast-serif",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#141414",
};

export const metadata: Metadata = {
  title: "Heartflix — Hearts2Hearts Official Streaming App",
  description:
    "Stream Hearts Chase, Two Three H2H, S2cret Diary, Crunchy Hearts, BH2ND, Shorts, MVs, and Hearts2Hearts member vlogs on Heartflix.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/heartflix-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/heartflix-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Heartflix",
  },
};

export default function WatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PwaProvider>
      <WatchProvider>
        <RatingsProvider>
          <TvSpatialNavigation />
        <div
          className={`${netflixSans.variable} ${bitblastSerif.variable} heartflix-shell min-h-screen bg-[#141414] text-neutral-100 antialiased selection:bg-[#e50914] selection:text-white`}
        >
          <HeartflixIntro />
          <HeartflixProfilePickerWrapper />
          <WatchNavigation />
          <WatchSearchOverlay />
          <HoverPreviewPortal />
          <MobilePreviewSheet />
          <SeriesInfoModal />
          <CastProfileModal />
          <NetflixSettingsModal />
          <div className="min-h-screen pb-8 md:pb-4">{children}</div>
          <HeartflixFooter />
          <FloatingMiniPlayer />
          <BackToTopButton />
          <KeyboardShortcutsModal />
          <NetflixBottomBar />
        </div>
        </RatingsProvider>
      </WatchProvider>
    </PwaProvider>
  );
}
