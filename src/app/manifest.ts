import type { MetadataRoute } from "next";
import { storeName } from "@/lib/config/store-brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: storeName,
    short_name: storeName,
    description:
      "Festive wear, everyday fashion and custom school and college uniforms from Shri Radha Creation in Agra.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#FAF7F2",
    icons: [
      {
        src: "/favicons/shri-radha-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/favicons/shri-radha-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
