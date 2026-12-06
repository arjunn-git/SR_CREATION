import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { openAdminData, adminDataError } from "@/lib/services/admin-data";
import { defaultStorefrontSettings, storefrontSettingsSchema } from "@/lib/config/storefront-settings";

export async function GET() {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { data, error } = await access.db.from("storefront_settings").select("content").eq("id", 1).maybeSingle();
  if (error) return adminDataError(error, "settings");
  const parsed = storefrontSettingsSchema.safeParse(data?.content);
  return NextResponse.json({ settings: parsed.success ? parsed.data : defaultStorefrontSettings });
}

export async function PUT(request: Request) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const input = storefrontSettingsSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Check the storefront text, both outlets and the HTTPS Instagram link." }, { status: 400 });
  const { error } = await access.db.from("storefront_settings").upsert({ id: 1, content: input.data, updated_at: new Date().toISOString() });
  if (error) return adminDataError(error, "settings");
  revalidatePath("/", "layout");
  return NextResponse.json({ success: true });
}
