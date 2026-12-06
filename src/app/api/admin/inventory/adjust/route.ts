import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { openAdminData, adminDataError } from "@/lib/services/admin-data";

const adjustment = z.object({
  variant_id: z.uuid(), new_count: z.int().min(0).max(1_000_000), reason: z.string().trim().min(1).max(300),
});

export async function POST(request: Request) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const input = adjustment.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Enter a whole-number stock count and a reason." }, { status: 400 });
  const { data, error } = await access.db.rpc("adjust_store_inventory", {
    p_id: input.data.variant_id, p_count: input.data.new_count, p_reason: input.data.reason, p_actor: access.email,
  });
  if (error) return adminDataError(error, "catalog");
  revalidatePath("/");
  return NextResponse.json({ success: true, ...data });
}
