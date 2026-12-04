import { storeDefaultIcon } from "@/lib/config/store-brand";
import { getStorefrontSettings } from "@/lib/services/storefront-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const { faviconUrl } = await getStorefrontSettings();
  return new Response(null, {
    status: 307,
    headers: {
      Location: faviconUrl || storeDefaultIcon,
      "Cache-Control": "no-store",
    },
  });
}
