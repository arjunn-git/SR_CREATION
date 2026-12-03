const referenceImages: Record<string, string> = {
  "photo-1523050854058-8df90110c9f1": "college-navy",
  "photo-1507679799987-c73779587ccf": "college-charcoal",
  "photo-1503676260728-1c00da094a0b": "school",
  "photo-1515886657613-9f3515b0c78f": "coord",
  "photo-1541099649105-f69ad21f3246": "denim",
  "photo-1583391733956-6c78276477e2": "lehenga",
  "photo-1595777457583-95e059d581b8": "kurti",
  "photo-1605100804763-247f67b3557e": "bandarwar",
};

const legacyOrigin = "https://images.unsplash.com/";
const referenceDirectory = "/images/catalog-reference/";

export function catalogImageSource(src: string | null | undefined) {
  if (!src?.trim()) return null;
  if (!src.startsWith(legacyOrigin)) return src;

  const photoId = src.slice(legacyOrigin.length).split(/[?#]/, 1)[0];
  const reference = Object.hasOwn(referenceImages, photoId) ? referenceImages[photoId] : undefined;
  return reference ? `${referenceDirectory}${reference}.webp` : src;
}

export function isCatalogReferenceImage(src: string | null | undefined) {
  return catalogImageSource(src)?.startsWith(referenceDirectory) ?? false;
}
