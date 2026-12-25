import type { Metadata } from "next";
import { DownloadAppClient } from "@/components/watch/DownloadAppClient";

export const metadata: Metadata = {
  title: "Download Heartflix App — Android, Google TV & Windows",
  description:
    "Download the official Heartflix APK for Android and Google TV or the installer for Windows PC from GitHub.",
};

export default function WatchDownloadPage() {
  return <DownloadAppClient />;
}
