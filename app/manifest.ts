import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/watch",
    name: "Heartflix — Hearts2Hearts",
    short_name: "Heartflix",
    description:
      "Official Hearts2Hearts streaming app — Hearts Chase, Two Three H2H, S2cret Diary, Crunchy Hearts, BH2ND, Shorts, MVs & Member Vlogs.",
    start_url: "/watch?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    background_color: "#141414",
    theme_color: "#141414",
    orientation: "any",
    categories: ["entertainment", "video"],
    icons: [
      {
        src: "/icons/heartflix-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/heartflix-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/heartflix-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Home",
        short_name: "Home",
        url: "/watch",
        icons: [{ src: "/icons/heartflix-192.png", sizes: "192x192" }],
      },
      {
        name: "Fast Laughs · Shorts",
        short_name: "Shorts",
        url: "/watch/shorts",
        icons: [{ src: "/icons/heartflix-192.png", sizes: "192x192" }],
      },
      {
        name: "Episodes",
        short_name: "Episodes",
        url: "/watch/episodes",
        icons: [{ src: "/icons/heartflix-192.png", sizes: "192x192" }],
      },
      {
        name: "My Heartflix",
        short_name: "My List",
        url: "/watch/my-list",
        icons: [{ src: "/icons/heartflix-192.png", sizes: "192x192" }],
      },
    ],
  };
}
