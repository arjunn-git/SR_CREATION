import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDataError, openAdminData } from "@/lib/services/admin-data";
import { slugify } from "@/lib/services/admin-catalog";

const categoryFields = z.object({
  name: z.string().trim().min(1).max(100),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(140).optional(),
  description: z.string().trim().max(1000).optional(),
  is_active: z.boolean().optional(),
});

export async function GET() {
  const access = await openAdminData();
  if (access.response) return access.response;
  const { data, error } = await access.db.from("categories").select("*").order("name");
  if (error) return adminDataError(error, "catalog");
  return NextResponse.json({ success: true, categories: data });
}

export async function POST(request: Request) {
  return saveCategory(request);
}

export async function PUT(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (!z.uuid().safeParse(id).success) return NextResponse.json({ error: "Collection not found." }, { status: 404 });
  return saveCategory(request, id!);
}

async function saveCategory(request: Request, id?: string) {
  const access = await openAdminData();
  if (access.response) return access.response;
  const input = categoryFields.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Enter a collection name and a valid URL slug." }, { status: 400 });
  const slug = input.data.slug || slugify(input.data.name);
  if (!slug) return NextResponse.json({ error: "Enter a URL slug with letters or numbers." }, { status: 400 });
  const values = { ...input.data, slug };
  const table = access.db.from("categories");
  const { data, error } = await (id ? table.update(values).eq("id", id) : table.insert(values)).select().maybeSingle();
  if (error) return adminDataError(error, "catalog");
  if (!data) return NextResponse.json({ error: "Collection not found." }, { status: 404 });
  revalidatePath("/");
  return NextResponse.json({ success: true, category: data }, { status: id ? 200 : 201 });
}
