import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { isLiveSupabaseConfigured } from "@/lib/services/auth";
import { defaultStorefrontSettings, storefrontSettingsSchema } from "@/lib/config/storefront-settings";

export const getStorefrontSettings = cache(async () => {
  if (isLiveSupabaseConfigured()) {
    try {
      const { data, error } = await createPublicClient().from("storefront_settings").select("content").eq("id", 1).maybeSingle();
      if (!error && data) {
        const settings = storefrontSettingsSchema.safeParse(data.content);
        if (settings.success) return settings.data;
      }
    } catch {
      // Standard storefront copy is available while the database is offline.
    }
  }
  return defaultStorefrontSettings;
});
