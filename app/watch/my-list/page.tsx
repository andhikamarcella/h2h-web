import type { Metadata } from "next";
import { MyListClient } from "@/components/watch/MyListClient";

export const metadata: Metadata = {
  title: "My List · WATCH — H2H UNIVERSE",
  description: "Your saved Hearts2Hearts series and episodes on Watch.",
};

export default function WatchMyListPage() {
  return <MyListClient />;
}
