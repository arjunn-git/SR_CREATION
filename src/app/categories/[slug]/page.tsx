import { storefrontMarket } from "@/lib/config/market";
import { storeName, storeUrl } from "@/lib/config/store-brand";
import { storefrontPageMetadata, structuredData } from "@/lib/config/storefront-seo";
import { catalogImageSource } from "@/lib/config/catalog-images";
import { cookies } from "next/headers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/storefront/ProductCard";
import { getCategoryBySlug, getProducts } from "@/lib/services/products";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, PackageOpen } from "lucide-react";
import type { Metadata } from "next";

interface CategoryPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return {
      title: "Category Not Found",
    };
  }

  return storefrontPageMetadata({
    path: `/categories/${slug}`,
    title: category.name,
    description: category.description?.trim() || `Shop ${category.name} from ${storeName} in Agra.`,
    image: catalogImageSource(category.image_url),
    imageAlt: category.name,
    icon: "/favicons/collections.svg",
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const cookieStore = await cookies();
  const rawMarket = cookieStore.get("one_store_market")?.value;
  const market = storefrontMarket(rawMarket);

  const products = await getProducts({ categorySlug: slug, market });

  const categoryJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: category.description,
    url: `${storeUrl}/categories/${slug}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: products.filter((product) => !product.is_test_data).map((prod, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${storeUrl}/products/${prod.slug}`,
        name: prod.name,
      })),
    },
  };

  const breadcrumbsJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: storeUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Categories",
        item: `${storeUrl}/categories`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: category.name,
        item: `${storeUrl}/categories/${slug}`,
      },
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(categoryJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(breadcrumbsJsonLd) }}
      />
      <Header />

      <main className="flex-1 py-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs text-[#6B5B5E] mb-6">
            <Link href="/" className="hover:text-[#1F1215] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/categories" className="hover:text-[#1F1215] transition-colors">
              Categories
            </Link>
            <span>/</span>
            <span className="text-[#7C1D32]">{category.name}</span>
          </div>

          {/* Department Header */}
          <div className="border-b border-[#E8E0D5] pb-8 mb-10">
            <h1 className="text-3xl md:text-5xl font-extrabold text-[#1F1215] tracking-tight">
              {category.name}
            </h1>
            <p className="text-xs md:text-sm text-[#6B5B5E] mt-2 max-w-2xl leading-relaxed">
              {category.description}
            </p>
            <div className="mt-4 text-xs text-[#7C1D32]">
              {products.length} {products.length === 1 ? "model" : "models"} currently available
            </div>
          </div>

          {/* Product grid */}
          {products.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-[#E8E0D5] rounded-xl bg-[#FFFFFF]/20">
              <PackageOpen className="h-10 w-10 text-[#6B5B5E] mb-3" />
              <h3 className="text-base font-bold text-[#1F1215]">Department Empty</h3>
              <p className="text-xs text-[#6B5B5E] mt-1">
                New inventory is actively being stocked for this department.
              </p>
              <Link
                href="/products"
                className="mt-4 px-4 py-2 rounded-lg bg-[#FFFFFF] text-[#7C1D32] text-xs font-semibold border border-[#E8E0D5]"
              >
                View All Products
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
