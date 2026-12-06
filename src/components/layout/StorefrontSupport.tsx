import { AssistantLauncher } from "@/components/ai/AssistantLauncher";
import { getStorefrontSettings } from "@/lib/services/storefront-settings";

export async function StorefrontSupport() {
  const settings = await getStorefrontSettings();
  return <AssistantLauncher instagramUrl={settings.instagramUrl} />;
}
