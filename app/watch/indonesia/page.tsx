import type { Metadata } from "next";
import { IndonesiaHubClient } from "@/components/watch/IndonesiaHubClient";

export const metadata: Metadata = {
  title: "H2H in Indonesia · Heartflix",
  description:
    "Watch Hearts2Hearts in Indonesia directly on Heartflix — Jakarta fanmeeting, LaLaLa Fest, Bali vlogs with Carmen, Scarlett campaigns, and Indonesian creator collabs.",
};

export default function IndonesiaPage() {
  return <IndonesiaHubClient />;
}
