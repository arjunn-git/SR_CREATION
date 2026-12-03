import type { MetadataRoute } from "next";
import { storeUrl } from "@/lib/config/store-brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/auth/", "/account", "/checkout", "/orders", "/cart", "/wishlist"],
    },
    sitemap: `${storeUrl}/sitemap.xml`,
  };
}
