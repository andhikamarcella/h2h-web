import type { Metadata } from "next";
import { EpisodesBrowseClient } from "@/components/watch/EpisodesBrowseClient";

export const metadata: Metadata = {
  title: "All Episodes · Heartflix — H2H UNIVERSE",
  description:
    "Browse and filter all verified Hearts2Hearts variety, behind-the-scenes, and vlog episodes.",
};

export default function WatchEpisodesPage() {
  return <EpisodesBrowseClient />;
}
