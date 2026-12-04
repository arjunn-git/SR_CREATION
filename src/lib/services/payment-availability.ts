import { hasStoreDatabase } from "@/lib/supabase/admin";
import { isSellingMarket, type MarketCode } from "@/lib/config/market";

function configured(value?: string) {
  return Boolean(value?.trim() && !/placeholder|^your-/i.test(value));
}

export function getPaymentAvailability(market: MarketCode) {
  const provider = market === "IN" ? "razorpay" : "stripe";
  const credentialsReady = market === "IN"
    ? configured(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) && configured(process.env.RAZORPAY_KEY_SECRET) && configured(process.env.RAZORPAY_WEBHOOK_SECRET)
    : configured(process.env.STRIPE_SECRET_KEY) && configured(process.env.STRIPE_WEBHOOK_SECRET);
  return {
    provider, available: isSellingMarket(market) && hasStoreDatabase() && credentialsReady,
    cashOnDelivery: market === "IN" && hasStoreDatabase(),
  } as const;
}
