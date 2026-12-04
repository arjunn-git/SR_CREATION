import { createAdminClient } from "@/lib/supabase/admin";
import { hasStoreDatabase } from "@/lib/supabase/admin";
import { cookies } from "next/headers";
import crypto from "crypto";

import { OFFICIAL_ADMIN_EMAIL, ADMIN_SESSION_SECRET, verifyAdminTokenEdge } from "./admin-shared";

export { OFFICIAL_ADMIN_EMAIL, ADMIN_SESSION_SECRET };

// -----------------------------------------------------------------------------
// 1. In-Memory Anti-Brute-Force Rate Limiter
// -----------------------------------------------------------------------------
interface AttemptRecord {
  count: number;
  firstAttemptAt: number;
  lockedUntil: number;
}

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const LOCKOUT_MS = 60 * 1000; // 60 seconds lockout

const attemptStore = new Map<string, AttemptRecord>();

export function checkAdminRateLimit(identifier: string): {
  allowed: boolean;
  remainingAttempts: number;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const record = attemptStore.get(identifier);

  if (!record) {
    return { allowed: true, remainingAttempts: MAX_FAILED_ATTEMPTS };
  }

  // Check if locked
  if (record.lockedUntil > now) {
    const retryAfterSeconds = Math.ceil((record.lockedUntil - now) / 1000);
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds,
    };
  }

  // Reset window if expired
  if (now - record.firstAttemptAt > WINDOW_MS) {
    attemptStore.delete(identifier);
    return { allowed: true, remainingAttempts: MAX_FAILED_ATTEMPTS };
  }

  return {
    allowed: true,
    remainingAttempts: Math.max(0, MAX_FAILED_ATTEMPTS - record.count),
  };
}

export function recordFailedAdminAttempt(identifier: string): {
  locked: boolean;
  remainingAttempts: number;
  retryAfterSeconds?: number;
} {
  const now = Date.now();
  const record = attemptStore.get(identifier);

  if (!record || now - record.firstAttemptAt > WINDOW_MS) {
    attemptStore.set(identifier, {
      count: 1,
      firstAttemptAt: now,
      lockedUntil: 0,
    });
    return { locked: false, remainingAttempts: MAX_FAILED_ATTEMPTS - 1 };
  }

  record.count += 1;

  if (record.count >= MAX_FAILED_ATTEMPTS) {
    record.lockedUntil = now + LOCKOUT_MS;
    return {
      locked: true,
      remainingAttempts: 0,
      retryAfterSeconds: Math.ceil(LOCKOUT_MS / 1000),
    };
  }

  return {
    locked: false,
    remainingAttempts: MAX_FAILED_ATTEMPTS - record.count,
  };
}

export function resetAdminRateLimit(identifier: string): void {
  attemptStore.delete(identifier);
}

// -----------------------------------------------------------------------------
// 2. Cryptographic Admin Session Token (for isolated admin session cookies)
// -----------------------------------------------------------------------------
export function createAdminToken(email: string): string {
  const payload = JSON.stringify({
    email: email.toLowerCase().trim(),
    role: "admin",
    issuedAt: Date.now(),
  });
  const hmac = crypto.createHmac("sha256", ADMIN_SESSION_SECRET).update(payload).digest("hex");
  return Buffer.from(payload).toString("base64") + "." + hmac;
}

export function findRegisteredAdmin(db: ReturnType<typeof createAdminClient>, email: string) {
  return db.from("admin_users").select("id,email,is_active").eq("email", email).maybeSingle();
}

export async function verifyAdminRequest(_request?: Request): Promise<{
  authorized: boolean;
  user?: { id: string; email: string };
  email?: string;
  error?: string;
  status: number;
}> {
  const cookieStore = await cookies();
  const token = await verifyAdminTokenEdge(cookieStore.get("one_store_admin_token")?.value);
  if (!token.valid || !token.email) {
    return { authorized: false, status: 401, error: "Sign in to the Shri Radha Creation admin portal." };
  }

  if (hasStoreDatabase()) {
    const { data, error } = await findRegisteredAdmin(createAdminClient(), token.email);
    if (error) return { authorized: false, status: 503, error: "Could not verify the administrator registry." };
    if (!data?.is_active) return { authorized: false, status: 403, error: "This account is not enrolled as an active store administrator." };
    return { authorized: true, status: 200, email: data.email, user: { id: data.id, email: data.email } };
  }

  return { authorized: true, status: 200, email: token.email, user: { id: "configured-owner", email: token.email } };
}
