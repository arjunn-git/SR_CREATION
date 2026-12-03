import { DynamicFaviconManager } from "@/components/layout/DynamicFaviconManager";
import { AIAssistantWidget } from "@/components/ai/AIAssistantWidget";
import { getStorefrontSettings } from "@/lib/services/storefront-settings";

export async function StorefrontSupport() {
  const settings = await getStorefrontSettings();
  return (
    <>
      <DynamicFaviconManager customIcon={settings.faviconUrl} />
      <AIAssistantWidget instagramUrl={settings.instagramUrl} />
    </>
  );
}
