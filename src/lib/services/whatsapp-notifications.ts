import { storePhone } from "@/lib/config/store-brand";

export async function sendStoreWhatsApp(kind: "order" | "enquiry", reference: string, summary: string) {
  const sender = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const template = kind === "order" ? process.env.WHATSAPP_ORDER_TEMPLATE : process.env.WHATSAPP_ENQUIRY_TEMPLATE;
  if (!sender || !/^\d+$/.test(sender) || !token || !template) return false;

  const parameter = (text: string, limit: number) => ({
    type: "text",
    text: text.replace(/\s+/g, " ").trim().slice(0, limit),
  });
  try {
    const response = await fetch(`https://graph.facebook.com/v23.0/${sender}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: storePhone.slice(1),
        type: "template",
        template: {
          name: template,
          language: { code: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en_US" },
          components: [{ type: "body", parameters: [parameter(reference, 80), parameter(summary, 850)] }],
        },
      }),
    });
    if (!response.ok) console.error("WhatsApp notification rejected", kind, response.status);
    return response.ok;
  } catch {
    console.error("WhatsApp notification request failed", kind);
    return false;
  }
}
