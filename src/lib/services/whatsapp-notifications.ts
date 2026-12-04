import "server-only";
import { storePhone } from "@/lib/config/store-brand";
import { createAdminClient, hasStoreDatabase } from "@/lib/supabase/admin";

async function privateOrderRecipients() {
  if (!hasStoreDatabase()) return [];
  const { data, error } = await createAdminClient().from("order_whatsapp_recipients").select("phone_number");
  if (error) {
    console.error("Could not load private WhatsApp order recipients", error.code);
    return [];
  }
  return data.map(({ phone_number }) => String(phone_number));
}

export async function sendStoreWhatsApp(kind: "order" | "enquiry", reference: string, summary: string) {
  const sender = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const template = kind === "order" ? process.env.WHATSAPP_ORDER_TEMPLATE : process.env.WHATSAPP_ENQUIRY_TEMPLATE;
  if (!sender || !/^\d+$/.test(sender) || !token || !template) return false;

  const parameter = (text: string, limit: number) => ({
    type: "text",
    text: text.replace(/\s+/g, " ").trim().slice(0, limit),
  });
  const recipients = new Set([storePhone.slice(1), ...(kind === "order" ? await privateOrderRecipients() : [])]);
  const body = {
    messaging_product: "whatsapp",
    type: "template",
    template: {
      name: template,
      language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en_US" },
      components: [{ type: "body", parameters: [parameter(reference, 80), parameter(summary, 850)] }],
    },
  };
  const results = await Promise.allSettled([...recipients].map((to) => fetch(`https://graph.facebook.com/v23.0/${sender}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({ ...body, to }),
  })));
  const delivered = results.map((result) => {
    if (result.status === "rejected") {
      console.error("WhatsApp notification request failed", kind);
      return false;
    }
    if (!result.value.ok) console.error("WhatsApp notification rejected", kind, result.value.status);
    return result.value.ok;
  });
  return delivered.every(Boolean);
}
