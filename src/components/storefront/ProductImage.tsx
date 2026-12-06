"use client";

import { useCallback, useState, type ComponentPropsWithoutRef } from "react";
import { getImageProps } from "next/image";
import { ImageOff } from "lucide-react";
import { catalogImageSource } from "@/lib/config/catalog-images";

type ProductImageProps = Omit<ComponentPropsWithoutRef<"img">, "src" | "onError" | "alt"> & {
  src?: string | null;
  alt: string;
  showPlaceholderLabel?: boolean;
};

export function ProductImage({
  src,
  alt,
  className,
  showPlaceholderLabel = false,
  loading = "lazy",
  sizes,
  ...imageProps
}: ProductImageProps) {
  const source = catalogImageSource(src);
  const [failedSource, setFailedSource] = useState<string | null>(null);

  const checkImage = useCallback((image: HTMLImageElement | null) => {
    if (image?.complete && image.naturalWidth === 0) setFailedSource(source);
  }, [source]);

  if (!source || failedSource === source) {
    return (
      <span
        className={`flex flex-col items-center justify-center gap-2 bg-[#f3e9dd] text-[#66545a] ${className || ""}`}
        data-product-image-placeholder
        aria-hidden={alt === ""}
        role={alt && !showPlaceholderLabel ? "img" : undefined}
        aria-label={alt && !showPlaceholderLabel ? `Photo unavailable for ${alt}` : undefined}
      >
        <ImageOff className={showPlaceholderLabel ? "h-8 w-8" : "h-4 w-4"} aria-hidden="true" />
        {showPlaceholderLabel && <span className="text-sm">Photo unavailable</span>}
      </span>
    );
  }

  const responsive = sizes && source.startsWith("/images/")
    ? getImageProps({ src: source, alt, width: 640, height: 640, sizes, loading }).props
    : null;

  return (
    // Product images can come from customer-configured catalog sources.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={source}
      ref={checkImage}
      src={responsive?.src ?? source}
      srcSet={responsive?.srcSet}
      sizes={responsive?.sizes}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => setFailedSource(source)}
      {...imageProps}
    />
  );
}
