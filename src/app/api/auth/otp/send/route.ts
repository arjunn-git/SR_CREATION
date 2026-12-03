import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { isLiveSupabaseConfigured } from "@/lib/services/auth";

const form = z.object({
  email: z.email().trim().toLowerCase().max(254),
  mode: z.enum(["login", "signup"]),
  fullName: z.string().trim().max(150).optional(),
  marketingConsent: z.boolean().optional(),
});

export async function POST(request: Request) {
  const input = form.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ success: false, error: "Enter a valid email address." }, { status: 400 });
  if (!isLiveSupabaseConfigured()) {
    return NextResponse.json({ success: false, error: "Email sign-in is temporarily unavailable." }, { status: 503 });
  }

  const { email, mode, fullName, marketingConsent } = input.data;
  const db = await createClient();
  const { error } = await db.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: mode === "signup", data: mode === "signup" ? { full_name: fullName, marketing_consent: marketingConsent ?? false } : undefined },
  }).catch(() => ({ error: { status: 503, code: "unavailable" } }));
  if (error?.status === 429) return NextResponse.json({ success: false, rateLimited: true, retryAfter: 60 }, { status: 429 });
  if (error && error.code !== "user_not_found") {
    return NextResponse.json({ success: false, error: "Could not send your sign-in code. Try again shortly." }, { status: 503 });
  }
  return NextResponse.json({ success: true });
}
