import type { MetadataRoute } from "next";
import { storeUrl } from "@/lib/config/store-brand";
import { getCategories, getProducts } from "@/lib/services/products";

export const dynamic = "force-dynamic";

const pages = ["/", "/products", "/categories", "/offers", "/about", "/support",
  "/shipping-policy", "/returns-policy", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return [
    ...pages.map((path) => ({ url: new URL(path, storeUrl).href })),
    ...categories.map(({ slug }) => ({ url: `${storeUrl}/categories/${slug}` })),
    ...products.filter((product) => !product.is_test_data).map((product) => ({
      url: `${storeUrl}/products/${product.slug}`,
      lastModified: /^[0-9a-f]{8}-/i.test(product.id) ? product.updated_at : undefined,
    })),
  ];
}
