import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHash, timingSafeEqual } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, hasStoreDatabase } from "@/lib/supabase/admin";
import {
  OFFICIAL_ADMIN_EMAIL, ADMIN_SESSION_SECRET, checkAdminRateLimit,
  recordFailedAdminAttempt, resetAdminRateLimit, createAdminToken,
} from "@/lib/services/admin-auth";

const digest = (value: string) => createHash("sha256").update(value).digest();

export async function POST(request: Request) {
  const configuredPassword = process.env.ADMIN_PASSWORD || process.env.ADMIN_INITIAL_PASSWORD;
  const configuredHash = process.env.ADMIN_PASSWORD_HASH;
  if (ADMIN_SESSION_SECRET.length < 32 || (!configuredPassword && !configuredHash && !hasStoreDatabase())) {
    return NextResponse.json({ error: "Owner sign-in has not been configured. Set up the admin credentials in Vercel." }, { status: 503 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const key = `admin_login_${ip}`;
  const limit = checkAdminRateLimit(key);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many attempts. Try again shortly.", retryAfter: limit.retryAfterSeconds }, { status: 429 });
  }

  try {
    const { email, password } = await request.json().catch(() => ({}));
    if (typeof email !== "string" || typeof password !== "string" || !password || password.length > 512) {
      return NextResponse.json({ error: "Enter your owner email and password." }, { status: 400 });
    }

    const reject = () => {
      const failed = recordFailedAdminAttempt(key);
      return NextResponse.json({ error: "Invalid administrative credentials.", retryAfter: failed.retryAfterSeconds }, { status: failed.locked ? 429 : 401 });
    };
    if (email.trim().toLowerCase() !== OFFICIAL_ADMIN_EMAIL) return reject();

    let valid = Boolean(
      (configuredPassword && timingSafeEqual(digest(password), digest(configuredPassword))) ||
      (configuredHash && /^[a-f0-9]{64}$/i.test(configuredHash) && timingSafeEqual(digest(password), Buffer.from(configuredHash, "hex")))
    );
    let authUserId: string | null = null;
    if (!valid && hasStoreDatabase()) {
      const db = await createClient();
      const { data, error } = await db.auth.signInWithPassword({ email: OFFICIAL_ADMIN_EMAIL, password });
      valid = !error && !!data.user?.email_confirmed_at && data.user.email?.toLowerCase() === OFFICIAL_ADMIN_EMAIL;
      authUserId = data.user?.id || null;
    }
    if (!valid) return reject();

    if (hasStoreDatabase()) {
      const db = createAdminClient();
      const { error } = await db.from("admin_users").upsert(
        { email: OFFICIAL_ADMIN_EMAIL, auth_user_id: authUserId, role: "owner", is_active: true },
        { onConflict: "email", ignoreDuplicates: true },
      );
      if (error) return NextResponse.json({ error: "The administrator registry is unavailable. Check the Supabase migrations." }, { status: 503 });
      const { data, error: lookupError } = await db.from("admin_users").select("is_active")
        .eq("email", OFFICIAL_ADMIN_EMAIL).maybeSingle();
      if (lookupError || !data?.is_active) {
        return NextResponse.json({ error: "The owner account is not active in the administrator registry." }, { status: lookupError ? 503 : 403 });
      }
    }

    resetAdminRateLimit(key);
    const jar = await cookies();
    jar.set("one_store_admin_token", createAdminToken(OFFICIAL_ADMIN_EMAIL), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 604800,
    });
    return NextResponse.json({ success: true, redirectTo: "/admin-portal/dashboard" });
  } catch {
    return NextResponse.json({ error: "Owner sign-in is temporarily unavailable." }, { status: 503 });
  }
}
