import { storeName, storeUrl } from "./store-brand";

export function structuredData(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function productSearchTitle(value: string) {
  const brandSuffix = /\s*[-–—|]\s*(?:Shri Radha Creation|One Store)\s*$/i;
  return value.replace(brandSuffix, "").trim();
}

export function storefrontPageMetadata({
  path, title, description, image, imageAlt, icon,
}: {
  path: string;
  title: string;
  description: string;
  image: string | null;
  imageAlt: string;
  icon: string;
}) {
  const url = new URL(path, storeUrl).href;
  const shareTitle = `${title} | ${storeName}`;
  const socialImage = image
    ? { url: image, alt: imageAlt }
    : { url: "/images/atelier/social.jpg", width: 1200, height: 630, alt: "Gold embroidery on a burgundy lehenga" };
  return {
    title,
    description,
    alternates: { canonical: url },
    icons: { icon },
    openGraph: {
      title: shareTitle, description, url, type: "website" as const, siteName: storeName,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image" as const, title: shareTitle, description, images: [socialImage.url],
    },
  };
}
