import { AIAssistantWidget } from "@/components/ai/AIAssistantWidget";
import { getStorefrontSettings } from "@/lib/services/storefront-settings";

export async function StorefrontSupport() {
  const settings = await getStorefrontSettings();
  return <AIAssistantWidget instagramUrl={settings.instagramUrl} />;
}
