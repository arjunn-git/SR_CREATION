import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Scissors, Shirt } from "lucide-react";
import celebrationSmall from "@/assets/atelier/celebration-480.avif";
import celebrationMedium from "@/assets/atelier/celebration-640.avif";
import celebrationLarge from "@/assets/atelier/celebration-768.avif";
import celebrationFull from "@/assets/atelier/celebration-1120.avif";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProductCard } from "@/components/storefront/ProductCard";
import { storeName, storePhone, storeUrl } from "@/lib/config/store-brand";
import { structuredData } from "@/lib/config/storefront-seo";
import { getStorefrontSettings } from "@/lib/services/storefront-settings";
import { getCategories, getProducts } from "@/lib/services/products";

export const metadata: Metadata = {
  title: { absolute: "Shri Radha Creation | Fashion & Uniforms in Agra" },
  description:
    "Shop lehengas, party wear and everyday fashion from S R Creation. Explore custom school and college uniforms and visit our two Agra outlets.",
  alternates: { canonical: "/" },
};

export const revalidate = 60;

const heroSizes = "(max-width: 760px) calc(100vw - 1.3rem), (max-width: 1600px) 50vw, 800px";
const heroAvifSrcSet = [celebrationSmall, celebrationMedium, celebrationLarge, celebrationFull]
  .map(({ src, width }) => `${src} ${width}w`)
  .join(", ");

const collections = [
  { title: "Festive wear", detail: "Lehengas & occasion wear", image: "lehengas", slug: "lehengas" },
  { title: "Everyday styles", detail: "Co-ord sets & casuals", image: "casuals", slug: "cord-sets" },
  { title: "School & college uniforms", detail: "Uniforms & tailored sets", image: "uniforms", slug: "college-uniforms", href: "#uniforms" },
];

export default async function Home() {
  const [categories, featuredProducts, settings] = await Promise.all([
    getCategories(),
    getProducts({ featuredOnly: true }),
    getStorefrontSettings(),
  ]);
  const categorySlugs = new Set(categories.map(({ slug }) => slug));

  const storeLocations = {
    "@context": "https://schema.org",
    "@graph": settings.outlets.map(({ name, address, query }, index) => ({
      "@type": "ClothingStore",
      "@id": `${storeUrl}/#outlet-${index + 1}`,
      name: `${storeName} – ${name}`,
      url: `${storeUrl}/#stores`,
      image: `${storeUrl}/images/atelier/social.jpg`,
      telephone: storePhone,
      parentOrganization: { "@id": `${storeUrl}/#organization` },
      sameAs: settings.instagramUrl,
      address: {
        "@type": "PostalAddress",
        streetAddress: address,
        addressLocality: "Agra",
        addressRegion: "Uttar Pradesh",
        addressCountry: "IN",
      },
      hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData(storeLocations) }} />
      <Header announcement={settings.announcement} />
      <main id="main-content" className="atelier-home">
        <div className="atelier-progress" aria-hidden="true" />
        <section className="atelier-hero" aria-labelledby="atelier-title">
          <div className="atelier-hero-copy">
            <p className="atelier-label atelier-hero-enter">Fashion &amp; tailoring in Agra</p>
            <h1 id="atelier-title" className="atelier-display">
              <span>{settings.heroTitle}</span>
              <em>{settings.heroAccent}</em>
            </h1>
            <p className="atelier-hero-description atelier-hero-enter">
              {settings.introduction}
            </p>
            <div className="atelier-actions atelier-hero-enter">
              <a href="#collections" className="atelier-button">Explore collections</a>
              <a href="#uniforms" className="atelier-hero-secondary">Uniform enquiries</a>
            </div>
          </div>
          <div className="atelier-hero-visual">
            <div className="atelier-hero-media">
              <picture>
                <source type="image/avif" srcSet={heroAvifSrcSet} sizes={heroSizes} />
                <Image
                  src="/images/atelier/celebration-hero.webp"
                  alt="Burgundy lehenga with gold embroidery beneath a terracotta arch"
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes={heroSizes}
                  className="atelier-hero-image"
                />
              </picture>
            </div>
            <span className="atelier-hero-frame" aria-hidden="true" />
            <Link href={categorySlugs.has("lehengas") ? "/categories/lehengas" : "/categories"} prefetch={false} className="atelier-hero-caption">
              <span aria-hidden="true">✦</span> Shop lehengas
            </Link>
          </div>
        </section>

        <div className="atelier-benefits">
          <span><Scissors aria-hidden="true" /> Direct manufacturer</span>
          <span><Shirt aria-hidden="true" /> Custom &amp; bulk orders</span>
          <span><MapPin aria-hidden="true" /> Two Agra outlets</span>
        </div>

        <section id="collections" className="atelier-section atelier-shell" aria-labelledby="collections-title">
          <div className="atelier-section-heading" data-atelier-reveal>
            <div>
              <p className="atelier-label">Shop by collection</p>
              <h2 id="collections-title" className="atelier-display">For every <em>occasion.</em></h2>
            </div>
            <Link href="/categories" className="atelier-text-link">View all categories</Link>
          </div>
          <div className="atelier-collections">
            {collections.map(({ title, detail, image, slug, href }) => (
              <Link
                href={href ?? (categorySlugs.has(slug) ? `/categories/${slug}` : "/categories")}
                key={slug}
                className="atelier-collection"
                data-atelier-reveal
              >
                <Image
                  src={`/images/atelier/${image}.webp`}
                  alt=""
                  fill
                  sizes={image === "lehengas" ? "(max-width: 560px) 95vw, 36vw" : "(max-width: 560px) 48vw, 33vw"}
                />
                <div className="atelier-collection-copy">
                  <p>{detail}</p>
                  <h3 className="atelier-display">{title}</h3>
                </div>
              </Link>
            ))}
          </div>
          <div className="atelier-category-links" role="group" aria-label="More collections">
            {[
              { slug: "party-wear", label: "Party wear" },
              { slug: "jeans-bottomwear", label: "Jeans & bottomwear" },
              { slug: "bandarwar-custom", label: "Handmade bandarwar" },
            ].filter(({ slug }) => categorySlugs.has(slug)).map(({ slug, label }) => (
              <Link key={slug} href={`/categories/${slug}`}>{label}</Link>
            ))}
          </div>
        </section>

        <section id="uniforms" className="atelier-uniforms atelier-shell" aria-labelledby="uniforms-title">
          <div className="atelier-uniform-image" data-atelier-reveal>
            <Image
              src="/images/atelier/tailoring.webp"
              alt="A tailor measuring fabric beside a pair of shears"
              fill
              sizes="(max-width: 760px) 100vw, 50vw"
            />
          </div>
          <div className="atelier-uniform-copy" data-atelier-reveal>
            <p className="atelier-label">Custom &amp; bulk orders</p>
            <h2 id="uniforms-title" className="atelier-display">Uniforms tailored<br /> <em>for your school.</em></h2>
            <p>
              We manufacture school and college uniforms in Agra. Contact us about sizing and bulk orders for your institution.
            </p>
            <div className="atelier-actions">
              <Link href="/support?subject=uniforms" className="atelier-button">Request a quote</Link>
              {categorySlugs.has("school-uniforms") && (
                <Link href="/categories/school-uniforms" className="atelier-text-link">Shop school uniforms</Link>
              )}
              {categorySlugs.has("college-uniforms") && (
                <Link href="/categories/college-uniforms" className="atelier-text-link">Shop college uniforms</Link>
              )}
            </div>
          </div>
        </section>

        {featuredProducts.length > 0 && (
          <section className="atelier-section atelier-shell" aria-labelledby="featured-title">
            <div className="atelier-section-heading" data-atelier-reveal>
              <div>
                <p className="atelier-label">Shop online</p>
                <h2 id="featured-title" className="atelier-display">Featured <em>pieces.</em></h2>
              </div>
              <Link href="/products" className="atelier-text-link">Shop all products</Link>
            </div>
            <div className="atelier-product-grid">
              {featuredProducts.slice(0, 4).map((product) => (
                <div key={product.id} data-atelier-reveal>
                  <ProductCard product={product} imageSizes="(max-width: 950px) 46vw, (max-width: 1440px) 22vw, 320px" />
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="stores" className="atelier-stores" aria-labelledby="stores-title">
          <div className="atelier-shell atelier-stores-inner">
            <div data-atelier-reveal>
              <p className="atelier-label">Visit in person</p>
              <h2 id="stores-title" className="atelier-display">Find us <em>in Agra.</em></h2>
              <p className="atelier-store-intro">Browse the collections and talk to us about fittings and custom orders at either of our outlets.</p>
              <a className="atelier-text-link atelier-instagram" href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">
                <Image src="/brand/instagram.svg" width={20} height={20} alt="" /> Follow on Instagram
              </a>
            </div>
            <div className="atelier-outlets">
              {settings.outlets.map(({ name, address, query }) => (
                <article key={name} data-atelier-reveal>
                  <MapPin aria-hidden="true" />
                  <div>
                    <h3 className="atelier-display">{name}</h3>
                    <address>{address}</address>
                    <a className="atelier-text-link" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`} target="_blank" rel="noopener noreferrer">
                      Get directions<span className="sr-only"> to {name}</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer instagramUrl={settings.instagramUrl} />
    </>
  );
}
