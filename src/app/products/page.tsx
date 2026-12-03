import { Suspense } from "react";
import { cookies } from "next/headers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/storefront/ProductCard";
import { getProducts, getCategories } from "@/lib/services/products";
import Link from "next/link";
import { PackageOpen } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Products — Curated Lifestyle, Audio & Minimalist Gear",
  description:
    "Explore our complete dual-market catalogue: studio acoustics, minimalist carry, and precision timepieces with fast tracked shipping to India & the UK.",
  alternates: {
    canonical: "https://shriradhacreation.com/products",
  },
  openGraph: {
    title: "All Products — Shri Radha Creation Curated Commerce",
    description:
      "Browse curated studio audio, daily minimalist carry, and precision chronographs with dual-market pricing in INR (₹) and GBP (£).",
    url: "https://shriradhacreation.com/products",
    type: "website",
  },
  icons: {
    icon: "/favicons/products.svg",
  },
};

interface ProductsPageProps {
  searchParams: Promise<{
    category?: string;
    sort?: string;
  }>;
}

async function ProductsList({ searchParams }: ProductsPageProps) {
  const resolvedParams = await searchParams;
  const currentCategory = resolvedParams.category;
  const currentSort = resolvedParams.sort || "featured";

  const cookieStore = await cookies();
  const rawMarket = cookieStore.get("one_store_market")?.value;
  const market = (rawMarket === "GB" ? "GB" : "IN") as "IN" | "GB";

  const [allProducts, categories] = await Promise.all([
    getProducts({ categorySlug: currentCategory, market }),
    getCategories(market),
  ]);

  const products = [...allProducts].sort((a, b) => {
    if (currentSort === "price-asc") {
      const priceA = market === "IN" ? a.price_inr : a.price_gbp;
      const priceB = market === "IN" ? b.price_inr : b.price_gbp;
      return priceA - priceB;
    }
    if (currentSort === "price-desc") {
      const priceA = market === "IN" ? a.price_inr : a.price_gbp;
      const priceB = market === "IN" ? b.price_inr : b.price_gbp;
      return priceB - priceA;
    }
    return 0;
  });

  return (
    <>
      {/* Header & Breadcrumb */}
      <div className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#E8E0D5] pb-8 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#6B5B5E] mb-2 font-medium">
            <Link href="/" className="hover:text-[#1F1215] transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#7C1D32]">Products</span>
            {currentCategory && (
              <>
                <span>/</span>
                <span className="text-[#1F1215] capitalize">
                  {currentCategory.replace("-", " ")}
                </span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#1F1215] tracking-tight">
            {currentCategory
              ? categories.find((c) => c.slug === currentCategory)?.name || "Category Products"
              : "All Engineered Products"}
          </h1>
          <p className="text-sm sm:text-base text-[#6B5B5E] mt-2 max-w-xl leading-relaxed">
            Precision-engineered essentials available for on-demand dispatch across India (INR ₹)
            and the United Kingdom (GBP £).
          </p>
        </div>

        <div className="mt-6 md:mt-0 flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs sm:text-sm text-[#6B5B5E] font-medium">
            Showing <strong className="text-[#1F1215]">{products.length}</strong> items
          </span>

          <div className="flex items-center gap-1.5 bg-[#FFFFFF] border border-[#E8E0D5] p-1 rounded-xl text-xs sm:text-sm">
            <Link
              href={`/products?${currentCategory ? `category=${currentCategory}&` : ""}sort=featured`}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                currentSort === "featured"
                  ? "bg-[#7C1D32] text-[#FAF7F2] font-bold"
                  : "text-[#6B5B5E] hover:text-[#1F1215]"
              }`}
            >
              Featured
            </Link>
            <Link
              href={`/products?${currentCategory ? `category=${currentCategory}&` : ""}sort=price-asc`}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                currentSort === "price-asc"
                  ? "bg-[#7C1D32] text-[#FAF7F2] font-bold"
                  : "text-[#6B5B5E] hover:text-[#1F1215]"
              }`}
            >
              Price: Low ↑
            </Link>
            <Link
              href={`/products?${currentCategory ? `category=${currentCategory}&` : ""}sort=price-desc`}
              className={`px-3 py-1.5 rounded-lg transition-all font-medium ${
                currentSort === "price-desc"
                  ? "bg-[#7C1D32] text-[#FAF7F2] font-bold"
                  : "text-[#6B5B5E] hover:text-[#1F1215]"
              }`}
            >
              Price: High ↓
            </Link>
          </div>
        </div>
      </div>

      {/* Categories Tab Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 text-xs sm:text-sm scrollbar-none">
        <Link
          href={`/products${currentSort !== "featured" ? `?sort=${currentSort}` : ""}`}
          className={`px-4 py-2 rounded-xl font-medium transition-all shrink-0 ${
            !currentCategory
              ? "bg-[#7C1D32] text-[#FAF7F2] font-bold shadow-sm shadow-[#7C1D32]/20"
              : "bg-[#FFFFFF] text-[#6B5B5E] hover:text-[#1F1215] border border-[#E8E0D5]"
          }`}
        >
          All Categories
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/products?category=${cat.slug}${currentSort !== "featured" ? `&sort=${currentSort}` : ""}`}
            className={`px-4 py-2 rounded-xl font-medium transition-all shrink-0 ${
              currentCategory === cat.slug
                ? "bg-[#7C1D32] text-[#FAF7F2] font-bold shadow-sm shadow-[#7C1D32]/20"
                : "bg-[#FFFFFF] text-[#6B5B5E] hover:text-[#1F1215] border border-[#E8E0D5]"
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-[#E8E0D5] rounded-2xl bg-[#FFFFFF]/20">
          <PackageOpen className="h-12 w-12 text-[#6B5B5E] mb-4" />
          <h3 className="text-lg font-bold text-[#1F1215]">No Products Found</h3>
          <p className="text-xs text-[#6B5B5E] max-w-sm mt-1">
            No active products match this category selection.
          </p>
          <Link
            href="/products"
            className="mt-6 px-6 py-2.5 rounded-lg bg-[#FFFFFF] text-[#7C1D32] border border-[#E8E0D5] text-xs font-semibold hover:border-[#7C1D32]"
          >
            Reset Filters
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </>
  );
}

export default function ProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <Header />

      <main className="flex-1 py-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <Suspense
            fallback={
              <div className="py-20 text-center text-xs text-[#6B5B5E] animate-pulse">
                Loading Shri Radha Creation catalog...
              </div>
            }
          >
            <ProductsList searchParams={searchParams} />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
