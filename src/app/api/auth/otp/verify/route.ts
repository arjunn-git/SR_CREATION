import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isLiveSupabaseConfigured } from "@/lib/services/auth";

const form = z.object({ email: z.email().trim().toLowerCase().max(254), token: z.string().regex(/^\d{6}$/) });

export async function POST(request: Request) {
  const input = form.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ success: false, error: "Enter the six-digit verification code." }, { status: 400 });
  if (!isLiveSupabaseConfigured()) return NextResponse.json({ success: false, error: "Email sign-in is temporarily unavailable." }, { status: 503 });

  const db = await createClient();
  const { data, error } = await db.auth.verifyOtp({ ...input.data, type: "email" })
    .catch(() => ({ data: null, error: { message: "Service unavailable" } }));
  if (error || !data?.session || !data.user?.email) {
    return NextResponse.json({ success: false, error: "That code could not be verified. Request a new code and try again." }, { status: 400 });
  }

  const user = data.user;
  const options = { path: "/", sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", maxAge: 2592000 };
  const jar = await cookies();
  jar.set("one_store_user_email", user.email!, options);
  jar.set("one_store_user_role", "customer", options);
  if (typeof user.user_metadata?.full_name === "string") jar.set("one_store_user_name", user.user_metadata.full_name, options);

  return NextResponse.json({ success: true, user: { id: user.id, email: user.email, role: "customer", fullName: user.user_metadata?.full_name } });
}
