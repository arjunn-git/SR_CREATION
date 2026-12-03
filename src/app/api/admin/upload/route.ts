import { NextResponse } from "next/server";
import { openAdminData, adminDataError } from "@/lib/services/admin-data";

const extensions: Record<string, string> = {
  "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif",
};

export async function POST(request: Request) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !Object.hasOwn(extensions, file.type) || !file.size || file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "Choose a JPEG, PNG, WebP or AVIF image up to 4 MB." }, { status: 400 });
  }

  const name = `${crypto.randomUUID()}.${extensions[file.type]}`;
  const bucket = access.db.storage.from("product-images");
  const { error } = await bucket.upload(name, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) return adminDataError(error);
  return NextResponse.json({ success: true, url: bucket.getPublicUrl(name).data.publicUrl, filename: name });
}
