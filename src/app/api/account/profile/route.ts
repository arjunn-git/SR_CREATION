import { NextResponse } from "next/server";
import { z } from "zod";
import { blankAddress, deliveryAddressError } from "@/lib/config/delivery-address";
import { changeDeliveryAddress } from "@/lib/services/address-book";
import { hasStoreDatabase } from "@/lib/supabase/admin";
import {
  resolveServerSession,
  getOrCreateCustomerProfile,
  getCustomerAddresses,
  updateCustomerProfile,
} from "@/lib/services/server-auth";
import { calculateProfileCompletion, validatePhoneNumber, validatePostalCode } from "@/lib/services/profile-validation";

export async function GET() {
  try {
    const session = await resolveServerSession();

    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const profile = await getOrCreateCustomerProfile(session);
    const addresses = await getCustomerAddresses(profile.id);

    const effectiveProfile = {
      ...profile,
      email: session.email,
      is_email_verified: profile.is_email_verified ?? true,
    };

    const completion = calculateProfileCompletion(effectiveProfile, addresses);

    return NextResponse.json({
      success: true,
      profile: effectiveProfile,
      addresses,
      completion,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  }
}

const profileForm = z.object({
  full_name: z.string().trim().max(120).nullish(),
  phone: z.string().trim().max(35).nullish(),
  preferred_currency: z.enum(["INR", "GBP"]).nullish(),
  country: z.enum(["IN", "GB"]).nullish(),
  apartment_unit: z.string().trim().max(150).nullish(),
  street_address: z.string().trim().max(200).nullish(),
  city: z.string().trim().max(100).nullish(),
  state_or_province: z.string().trim().max(100).nullish(),
  postal_code: z.string().trim().max(12).nullish(),
  delivery_instructions: z.string().trim().max(500).nullish(),
  marketing_consent: z.boolean().optional(),
});

export async function POST(request: Request) {
  try {
    const session = await resolveServerSession();

    if (!session) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const result = profileForm.safeParse(await request.json().catch(() => null));
    if (!result.success) {
      return NextResponse.json({ success: false, error: "Review your profile details and try again." }, { status: 400 });
    }
    const body = result.data;
    const {
      full_name,
      phone,
      preferred_currency,
      country,
      apartment_unit,
      street_address,
      city,
      state_or_province,
      postal_code,
      delivery_instructions,
      marketing_consent,
    } = body;

    const targetCountry: "IN" | "GB" = country || (preferred_currency === "GBP" ? "GB" : "IN");

    // Optional format validation if values are provided
    if (phone && !validatePhoneNumber(phone, targetCountry)) {
      return NextResponse.json(
        {
          success: false,
          error:
            targetCountry === "IN"
              ? "Invalid Indian mobile number (e.g. +91 98765 43210)"
              : "Invalid UK mobile number (e.g. +44 7911 123456)",
        },
        { status: 400 }
      );
    }

    if (postal_code && !validatePostalCode(postal_code, targetCountry)) {
      return NextResponse.json(
        {
          success: false,
          error:
            targetCountry === "IN"
              ? "Invalid Indian PIN code (6 digits, e.g. 400001)"
              : "Invalid UK postcode (e.g. SW1A 1AA)",
        },
        { status: 400 }
      );
    }

    const profileUpdates = {
      full_name: full_name?.trim() || null,
      phone: phone?.trim() || null,
      country: targetCountry,
      preferred_currency: preferred_currency || (targetCountry === "GB" ? "GBP" : "INR"),
      apartment_unit: apartment_unit?.trim() || null,
      street_address: street_address?.trim() || null,
      city: city?.trim() || null,
      state_or_province: state_or_province?.trim() || null,
      postal_code: postal_code?.trim()?.toUpperCase() || null,
      delivery_instructions: delivery_instructions?.trim() || null,
      marketing_consent: !!marketing_consent,
    };

    const { profile: updatedProfile, addresses: existingAddresses } = await updateCustomerProfile(session, profileUpdates);
    let savedAddresses: Awaited<ReturnType<typeof changeDeliveryAddress>>["addresses"] | undefined;
    let addressWarning: string | undefined;
    const defaultAddress = {
      ...blankAddress(targetCountry),
      recipient_name: profileUpdates.full_name || "",
      phone: profileUpdates.phone || "",
      line1: [profileUpdates.apartment_unit, profileUpdates.street_address].filter(Boolean).join(", "),
      city: profileUpdates.city || "",
      state_or_province: profileUpdates.state_or_province || "",
      postal_code: profileUpdates.postal_code || "",
      is_default: true,
    };
    if (session.source === "supabase" && hasStoreDatabase() && existingAddresses.length === 0 &&
      profileUpdates.street_address && !deliveryAddressError(defaultAddress)) {
      try {
        savedAddresses = (await changeDeliveryAddress(updatedProfile.id, null, defaultAddress)).addresses;
      } catch {
        addressWarning = "Your profile was updated. Add this delivery address in Saved addresses to use it as a saved address.";
      }
    }
    const addresses = savedAddresses ?? existingAddresses;
    const completion = calculateProfileCompletion(updatedProfile, addresses);
    const response = NextResponse.json({
      success: true,
      profile: updatedProfile,
      addresses,
      completion,
      addressWarning,
    });

    if (session.isAdmin) {
      response.cookies.set("one_store_user_name", "Store Admin", {
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
        sameSite: "lax",
      });
    } else if (profileUpdates.full_name) {
      response.cookies.set("one_store_user_name", profileUpdates.full_name, {
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
        sameSite: "lax",
      });
    }

    return response;
  } catch {
    return NextResponse.json({ success: false, error: "Could not save your profile. Please try again." }, { status: 503 });
  }
}
