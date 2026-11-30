import type { Metadata } from "next";
import localFont from "next/font/local";
import { Bebas_Neue } from "next/font/google";
import { WatchProvider } from "@/components/watch/WatchContext";
import { WatchNavigation } from "@/components/watch/WatchNavigation";
import { WatchSearchOverlay } from "@/components/watch/WatchSearchOverlay";
import { SeriesInfoModal } from "@/components/watch/SeriesInfoModal";
import { CastProfileModal } from "@/components/watch/CastProfileModal";
import { HoverPreviewPortal } from "@/components/watch/HoverPreviewPortal";
import { MobilePreviewSheet } from "@/components/watch/MobilePreviewSheet";
import { HeartflixIntro } from "@/components/watch/HeartflixIntro";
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

const netflixDisplay = Bebas_Neue({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-netflix-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Heartflix · H2H UNIVERSE — Official Hearts2Hearts Streaming",
  description:
    "Stream Hearts Chase, Two Three H2H, S2cret Diary, Crunchy Hearts, BH2ND, and Hearts2Hearts member vlogs on Heartflix.",
};

export default function WatchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WatchProvider>
      <div
        className={`${netflixSans.variable} ${netflixDisplay.variable} heartflix-shell min-h-screen bg-[#141414] text-neutral-100 antialiased selection:bg-[#e50914] selection:text-white`}
      >
        <HeartflixIntro />
        <WatchNavigation />
        <WatchSearchOverlay />
        <HoverPreviewPortal />
        <MobilePreviewSheet />
        <SeriesInfoModal />
        <CastProfileModal />
        <div className="min-h-[calc(100vh-120px)]">{children}</div>
        <HeartflixFooter />
      </div>
    </WatchProvider>
  );
}
