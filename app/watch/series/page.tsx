import type { Metadata } from "next";
import { SeriesIndexClient } from "@/components/watch/SeriesIndexClient";

export const metadata: Metadata = {
  title: "Series · Heartflix — H2H UNIVERSE",
  description:
    "Browse all official Hearts2Hearts variety, docu-behind, travel, and vlog series.",
};

export default function WatchSeriesIndexPage() {
  return <SeriesIndexClient />;
}
