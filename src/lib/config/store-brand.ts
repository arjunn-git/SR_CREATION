export const storeName = "Shri Radha Creation";
export const storePhone = "+919808809939";
export const storeWhatsAppUrl = `https://wa.me/${storePhone.slice(1)}`;
export const storeInstagramUrl = "https://www.instagram.com/shriradhacreation0907/";
const productionUrl = "https://one-store-gray.vercel.app";

export const storeUrl = (() => {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL || productionUrl);
    return url.protocol === "https:" && url.hostname !== "localhost" ? url.origin : productionUrl;
  } catch {
    return productionUrl;
  }
})();
