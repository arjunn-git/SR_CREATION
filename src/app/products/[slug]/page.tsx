import { storefrontMarket } from "@/lib/config/market";
import { catalogImageSource, isCatalogReferenceImage } from "@/lib/config/catalog-images";
import { storeName, storeUrl } from "@/lib/config/store-brand";
import { productSearchTitle, storefrontPageMetadata, structuredData } from "@/lib/config/storefront-seo";
import { getPaymentAvailability } from "@/lib/services/payment-availability";
import { cookies } from "next/headers";
import { z } from "zod";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductDetailView } from "@/components/storefront/ProductDetailView";
import { getProductBySlug, getProducts } from "@/lib/services/products";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

interface ProductPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  const image = catalogImageSource(product.images?.[0]);
  return {
    ...storefrontPageMetadata({
      path: `/products/${slug}`,
      title: productSearchTitle(product.seo_title || product.name) || product.name,
      description: product.seo_description?.trim() || product.description?.trim() ||
        `Explore ${product.name} from ${storeName} in Agra.`,
      image, imageAlt: product.name, icon: "/favicons/product-detail.svg",
    }),
    ...(product.is_test_data ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = (await getProducts({ categorySlug: product.category?.slug })).filter(
    (p) => p.id !== product.id
  );

  const market = storefrontMarket((await cookies()).get("one_store_market")?.value);
  const variant = product.variants?.[0];
  const price = market === "IN"
    ? product.price_inr + (variant?.price_inr_adjustment ?? 0)
    : product.price_gbp + (variant?.price_gbp_adjustment ?? 0);
  const images = (product.images ?? []).flatMap((src: string) => {
    const image = catalogImageSource(src);
    if (!image || isCatalogReferenceImage(src)) return [];
    try {
      const url = new URL(image, storeUrl);
      return url.protocol === "https:" ? [url.href] : [];
    } catch {
      return [];
    }
  });
  const offer = images.length > 0 && variant && price > 0 &&
    z.uuid().safeParse(product.id).success && getPaymentAvailability(market).available &&
    (market === "IN" ? product.available_in_in !== false : product.available_in_gb !== false)
    ? {
        "@type": "Offer",
        priceCurrency: market === "IN" ? "INR" : "GBP",
        price: price.toFixed(2),
        itemCondition: "https://schema.org/NewCondition",
        availability: variant.inventory_count > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        url: `${storeUrl}/products/${slug}`,
        seller: { "@id": `${storeUrl}/#organization` },
      }
    : undefined;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    url: `${storeUrl}/products/${slug}`,
    image: images.length ? images : undefined,
    description: product.description,
    sku: variant?.sku || product.sku,
    brand: { "@type": "Brand", name: storeName },
    offers: offer,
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
        name: "Products",
        item: `${storeUrl}/products`,
      },
      ...(product.category
        ? [
            {
              "@type": "ListItem",
              position: 3,
              name: product.category.name,
              item: `${storeUrl}/categories/${product.category.slug}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: product.name,
              item: `${storeUrl}/products/${slug}`,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 3,
              name: product.name,
              item: `${storeUrl}/products/${slug}`,
            },
          ]),
    ],
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2]">
      {offer && !product.is_test_data && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(productJsonLd) }} />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(breadcrumbsJsonLd) }}
      />
      <Header />

      <main className="flex-1 py-10 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs text-[#6B5B5E] mb-8">
            <Link href="/" className="hover:text-[#1F1215] transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link href="/products" className="hover:text-[#1F1215] transition-colors">
              Products
            </Link>
            {product.category && (
              <>
                <span>/</span>
                <Link
                  href={`/categories/${product.category.slug}`}
                  className="hover:text-[#1F1215] transition-colors"
                >
                  {product.category.name}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="text-[#7C1D32] truncate max-w-xs">{product.name}</span>
          </div>

          <ProductDetailView product={product} relatedProducts={related} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
