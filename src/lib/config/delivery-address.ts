import type { MarketCode } from "./market";
import { validatePhoneNumber, validatePostalCode } from "@/lib/services/profile-validation";

export const addressLabels = ["Home", "Work", "Other", "Office", "Warehouse"] as const;

export interface DeliveryAddress {
  label: string;
  recipient_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state_or_province: string;
  postal_code: string;
  country_code: MarketCode;
  is_default: boolean;
}

export interface SavedDeliveryAddress extends DeliveryAddress {
  id: string;
}

export const addressTextLimits = {
  label: 30, recipient_name: 120, phone: 35, line1: 200, line2: 150,
  city: 100, state_or_province: 100, postal_code: 12,
} as const;

export function blankAddress(country: MarketCode = "IN"): DeliveryAddress {
  return {
    label: "Home", recipient_name: "", phone: "", line1: "", line2: null,
    city: "", state_or_province: "", postal_code: "", country_code: country, is_default: false,
  };
}

export function normalizeDeliveryAddress(raw: unknown, current?: DeliveryAddress): DeliveryAddress | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const input = raw as Record<string, unknown>;
  const next: DeliveryAddress = { ...(current || blankAddress()) };
  for (const field of Object.keys(addressTextLimits) as (keyof typeof addressTextLimits)[]) {
    const value = input[field];
    if (value === undefined) continue;
    if (value === null && field === "line2") {
      next.line2 = null;
      continue;
    }
    if (typeof value !== "string" || value.trim().length > addressTextLimits[field]) return null;
    next[field] = field === "postal_code" ? value.trim().toUpperCase() : value.trim();
  }
  if (input.country_code !== undefined) {
    if (input.country_code !== "IN" && input.country_code !== "GB") return null;
    next.country_code = input.country_code;
  }
  if (input.is_default !== undefined) {
    if (typeof input.is_default !== "boolean") return null;
    next.is_default = input.is_default;
  }
  next.line2 ||= null;
  return next;
}

export function deliveryAddressError(address: DeliveryAddress): string | null {
  if (address.recipient_name.trim().length < 3) return "Enter the recipient’s full name.";
  if (!validatePhoneNumber(address.phone, address.country_code)) return "Enter a valid mobile number for the delivery country.";
  if (address.line1.trim().length < 5) return "Enter the house number and street or locality.";
  if (address.city.trim().length < 2) return "Enter a city or town.";
  if (address.state_or_province.trim().length < 2) return "Enter a state or region.";
  if (!validatePostalCode(address.postal_code, address.country_code)) {
    return address.country_code === "IN" ? "Enter a valid six-digit PIN code." : "Enter a valid UK postcode.";
  }
  return null;
}
