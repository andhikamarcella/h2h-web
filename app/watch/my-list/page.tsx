import type { Metadata } from "next";
import { MyListClient } from "@/components/watch/MyListClient";

export const metadata: Metadata = {
  title: "My List & Watch History · Heartflix — H2H UNIVERSE",
  description:
    "Your saved Heartflix watchlist, Continue Watching checkpoints, and Watch It Again history.",
};

export default function WatchMyListPage() {
  return <MyListClient />;
}
