// PWA manifest generator
// Generates /manifest.webmanifest

import { MetadataRoute } from "next";
import { APP_NAME, APP_URL } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${APP_NAME} - Discover Movies & TV Shows`,
    shortName: APP_NAME,
    description: "Discover movies and TV shows from around the world",
    startUrl: "/",
    display: "standalone",
    orientation: "portrait",
    background: "#030712",
    themeColor: "#030712",
    categories: ["entertainment", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
    ],
    shortcuts: [
      {
        name: "Browse Movies",
        url: "/browse",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
      {
        name: "Trending",
        url: "/browse?sort=trending",
        icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }],
      },
    ],
  };
}
