import fs from "fs";
import path from "path";
import { getProducts } from "@/lib/services/products";
import { createClient } from "@/lib/supabase/server";
import { readTextLines } from "@/lib/services/text-stream";
import { isLiveSupabaseConfigured } from "@/lib/services/auth";
import type { Product, ProductVariant, Category } from "@/lib/types/database";
import type {
  AIChatRequest,
  AIChatResponse,
  AIProductRecommendation,
} from "@/lib/types/ai";

export type ProductWithDetails = Product & {
  category?: Category;
  variants?: ProductVariant[];
};

// -----------------------------------------------------------------------------
// 1. In-Memory Anti-Abuse Rate Limiter (30 requests/minute per client)
// -----------------------------------------------------------------------------
const rateLimitMap = new Map<string, number[]>();

export function checkAiRateLimit(identifier: string, limit = 30, windowMs = 60000): boolean {
  const now = Date.now();
  const timestamps = rateLimitMap.get(identifier) || [];
  const validTimestamps = timestamps.filter((t) => now - t < windowMs);

  if (validTimestamps.length >= limit) {
    return false;
  }

  validTimestamps.push(now);
  rateLimitMap.set(identifier, validTimestamps);
  return true;
}

// -----------------------------------------------------------------------------
// 2. Persistent Granular User Conversations & Telemetry Logger
// -----------------------------------------------------------------------------
export interface AIConversationRecord {
  id: string;
  sessionId: string;
  actor: string;
  authUserId?: string;
  ip?: string;
  market: "IN" | "GB";
  query: string;
  reply: string;
  topic?: string;
  productsRecommended?: { id: string; name: string; price: string }[];
  provider: string;
  timestamp: string;
  feedback?: "helpful" | "unhelpful";
}

interface AIAssistantTelemetry {
  totalConversations: Set<string>;
  totalQueries: number;
  recommendationRequests: number;
  topicCounts: Record<string, number>;
  marketCounts: { IN: number; GB: number };
}

const CONVERSATIONS_FILE = path.join(process.cwd(), ".system_ai_conversations.json");

function loadPersistedConversations(): AIConversationRecord[] {
  try {
    if (fs.existsSync(CONVERSATIONS_FILE)) {
      const data = fs.readFileSync(CONVERSATIONS_FILE, "utf-8");
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return [];
}

function persistConversations(records: AIConversationRecord[]) {
  try {
    fs.writeFileSync(CONVERSATIONS_FILE, JSON.stringify(records.slice(0, 500)), "utf-8");
  } catch {}
}

declare global {
  // eslint-disable-next-line no-var
  var __one_store_ai_telemetry__: AIAssistantTelemetry | undefined;
  // eslint-disable-next-line no-var
  var __one_store_ai_conversations__: AIConversationRecord[] | undefined;
}

function getAiTelemetry(): AIAssistantTelemetry {
  if (!globalThis.__one_store_ai_telemetry__) {
    globalThis.__one_store_ai_telemetry__ = {
      totalConversations: new Set<string>(),
      totalQueries: 0,
      recommendationRequests: 0,
      topicCounts: {},
      marketCounts: { IN: 0, GB: 0 },
    };
  }
  return globalThis.__one_store_ai_telemetry__;
}

export function getAiConversations(): AIConversationRecord[] {
  if (!globalThis.__one_store_ai_conversations__) {
    globalThis.__one_store_ai_conversations__ = loadPersistedConversations();
  }
  return globalThis.__one_store_ai_conversations__;
}

export function recordAiConversation(record: AIConversationRecord) {
  const list = getAiConversations();
  list.unshift(record);
  if (list.length > 500) {
    list.pop();
  }
  persistConversations(list);
}

export function recordAiFeedback(conversationId: string, feedback: "helpful" | "unhelpful") {
  const list = getAiConversations();
  const target = list.find((c) => c.id === conversationId);
  if (target) {
    target.feedback = feedback;
    persistConversations(list);
  }
}

export function recordAiTelemetryEvent(params: {
  sessionId?: string;
  market?: "IN" | "GB";
  topic?: string;
  isRecommendation?: boolean;
}) {
  const tel = getAiTelemetry();
  tel.totalQueries += 1;
  if (params.sessionId) tel.totalConversations.add(params.sessionId);
  if (params.market) tel.marketCounts[params.market] = (tel.marketCounts[params.market] || 0) + 1;
  if (params.isRecommendation) tel.recommendationRequests += 1;
  if (params.topic) {
    tel.topicCounts[params.topic] = (tel.topicCounts[params.topic] || 0) + 1;
  }
}

export function getAiTelemetrySummary() {
  const tel = getAiTelemetry();
  const sortedTopics = Object.entries(tel.topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([topic, count]) => ({ topic, count }));

  return {
    totalConversations: tel.totalConversations.size,
    totalMessages: tel.totalQueries,
    totalRecommendationRequests: tel.recommendationRequests,
    activeProvider: resolveActiveProvider(),
    isLlmConfigured: resolveActiveProvider() !== "catalog",
    commonTopics: sortedTopics,
    marketBreakdown: tel.marketCounts,
  };
}

export function resolveActiveProvider() {
  const providers = {
    openai: process.env.OPENAI_API_KEY,
    gemini: process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY,
    groq: process.env.GROQ_API_KEY,
  };
  const preferred = process.env.AI_PROVIDER?.toLowerCase();
  if (preferred === "openai" || preferred === "gemini" || preferred === "groq") {
    return providers[preferred] ? preferred : "catalog";
  }
  return (["gemini", "groq", "openai"] as const).find((provider) => providers[provider]) ?? "catalog";
}

export function formatAiCurrency(amount: number, market: "IN" | "GB"): string {
  if (market === "GB") {
    return `£${amount.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function mapProductToRecommendation(
  product: ProductWithDetails,
  market: "IN" | "GB"
): AIProductRecommendation {
  const price = market === "GB" ? product.price_gbp : product.price_inr;
  const comparePrice = market === "GB" ? product.compare_at_price_gbp : product.compare_at_price_inr;
  const totalStock =
    product.variants?.reduce((sum: number, v: ProductVariant) => sum + (v.inventory_count || 0), 0) ?? 10;

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    priceInr: product.price_inr,
    priceGbp: product.price_gbp,
    formattedPrice: formatAiCurrency(price, market),
    compareAtFormattedPrice: comparePrice ? formatAiCurrency(comparePrice, market) : undefined,
    imageUrl: product.images?.[0] || undefined,
    categoryName: product.category?.name,
    inStock: totalStock > 0,
    inventoryCount: totalStock,
    sku: product.sku,
  };
}

export function sanitizeUserQuery(input: string): string {
  if (!input) return "";
  return input
    .replace(/[<>{}|\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1000);
}

const shoppingPrompts = ["Show school uniforms", "Find festive wear", "Find outfits under ₹2,000"];
const ignoredWords = new Set("a an and any are at below best buy can cheaper compare cost do find for from get have i in is it latest looking me most my need of on options or please price products range recommend recommendation same set show size stuff suggest than that the them there these this to under want wear what which with would you your".split(" "));

function terms(text: string) {
  return (text.toLowerCase().match(/[\p{L}]+/gu) ?? [])
    .filter((word) => word.length > 2 && !ignoredWords.has(word))
    .map((word) => word.replace(/s$/, ""));
}

function budget(text: string) {
  const match = text.match(/(?:under|below|up to|max(?:imum)?|within|budget(?: of)?)\s*(?:₹|£|rs\.?\s*)?\s*([\d,]+(?:\.\d+)?)\s*(k|thousand)?/i);
  if (!match) return null;
  return Number(match[1].replaceAll(",", "")) * (match[2] ? 1000 : 1);
}

async function customerOrderReply(query: string): Promise<AIChatResponse> {
  const provider = "catalog";
  if (!isLiveSupabaseConfigured()) {
    return { provider, reply: "Order lookup is temporarily unavailable. You can contact the store for help.", actionLink: { href: "/support", label: "Contact the store" } };
  }

  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) {
    return { provider, reply: "Sign in to check the status of your own orders.", actionLink: { href: "/login?next=/orders", label: "Sign in to view orders" } };
  }

  const { data: customer, error: profileError } = await db.from("customer_profiles")
    .select("id").eq("auth_user_id", user.id).maybeSingle();
  if (profileError) throw profileError;

  const actionLink = { href: "/orders", label: "View your orders" };
  if (!customer) return { provider, reply: "There are no orders linked to your account yet.", actionLink };

  const orderNumber = query.match(/\bOS-[A-Z0-9-]+\b/i)?.[0].toUpperCase();
  let lookup = db.from("orders")
    .select("order_number,status,payment_status,currency,total_amount,created_at,shipping_address,items:order_items(quantity)")
    .eq("customer_id", customer.id).order("created_at", { ascending: false }).limit(1);
  if (orderNumber) lookup = lookup.eq("order_number", orderNumber);

  const { data: order, error } = await lookup.maybeSingle();
  if (error) throw error;
  if (!order) return { provider, reply: "I couldn't find that order in your account. Check the reference and try again.", actionLink };

  const status = order.status.replaceAll("_", " ");
  const address = order.shipping_address;
  const tracking = address?.tracking_number;
  const total = formatAiCurrency(Number(order.total_amount), order.currency === "GBP" ? "GB" : "IN");
  return {
    provider,
    reply: `Order **${order.order_number}** is **${status}**. Payment status is **${order.payment_status}**.`
      + (tracking ? ` Tracking number: **${tracking}**${address?.carrier_name ? ` via ${address.carrier_name}` : ""}.` : ""),
    actionLink,
    orderInfo: {
      orderNumber: order.order_number, status: order.status, total, currency: order.currency,
      createdAt: order.created_at, itemsCount: order.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0,
    },
  };
}

async function streamModel(
  provider: "openai" | "groq" | "gemini",
  query: string,
  products: AIProductRecommendation[],
  onDelta: ((text: string) => void) | undefined,
  signal: AbortSignal | undefined,
) {
  const instruction = "You are the Shri Radha Creation shopping assistant. Help with clothing, school and college uniforms, and the Agra store. Use only the supplied catalog facts. Do not invent products, stock, discounts, delivery dates, policies, links, or order information. For missing details direct shoppers to the store. Respond in the customer's language in plain text or simple Markdown. Keep it concise.";
  const facts = JSON.stringify(products.map(({ name, formattedPrice, categoryName, inStock }) => ({ name, formattedPrice, categoryName, inStock })));
  const userText = JSON.stringify({ question: query, catalog: JSON.parse(facts) });
  const requestSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(18000)]) : AbortSignal.timeout(18000);
  let response: Response;

  if (provider === "gemini") {
    const model = process.env.AI_MODEL || "gemini-2.5-flash";
    response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
      method: "POST", signal: requestSignal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || "" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruction }] },
        contents: [{ role: "user", parts: [{ text: userText }] }],
        generationConfig: { maxOutputTokens: 600 },
      }),
    });
  } else {
    const groq = provider === "groq";
    const url = groq ? "https://api.groq.com/openai/v1/chat/completions"
      : process.env.OPENAI_BASE_URL || "https://api.openai.com/v1/chat/completions";
    response = await fetch(url, {
      method: "POST", signal: requestSignal,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${groq ? process.env.GROQ_API_KEY : process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.AI_MODEL || (groq ? "llama-3.1-8b-instant" : "gpt-4o-mini"),
        messages: [{ role: "system", content: instruction }, { role: "user", content: userText }],
        stream: true, max_completion_tokens: 450,
      }),
    });
  }

  if (!response.ok || !response.body) throw new Error("Model request failed.");
  let reply = "";
  for await (const line of readTextLines(response.body)) {
    if (!line.startsWith("data:")) continue;
    const data = line.slice(5).trim();
    if (data === "[DONE]") break;
    const event = JSON.parse(data);
    if (event.error) throw new Error("Model stream ended unexpectedly.");
    const delta: unknown = provider === "gemini"
      ? event.candidates?.[0]?.content?.parts?.filter((part: { thought?: boolean }) => !part.thought).map((part: { text?: string }) => part.text ?? "").join("")
      : event.choices?.[0]?.delta?.content;
    if (typeof delta === "string" && delta) {
      reply += delta;
      onDelta?.(delta);
    }
  }
  if (!reply.trim()) throw new Error("The model returned no reply.");
  return reply.trim();
}

export async function processAiAssistantChat(
  req: AIChatRequest,
  onDelta?: (text: string) => void,
  signal?: AbortSignal,
): Promise<AIChatResponse> {
  const query = sanitizeUserQuery(req.message);
  const market = req.market === "GB" ? "GB" : "IN";
  const result = (reply: string, actionLink?: AIChatResponse["actionLink"]): AIChatResponse =>
    ({ reply, actionLink, provider: "catalog", quickPrompts: shoppingPrompts });

  if (/\b(?:track|status|where|my|latest)\b.*\b(?:order|parcel|shipment)\b|\bOS-[A-Z0-9-]+/i.test(query)) {
    return customerOrderReply(query);
  }
  if (/\b(return|refund|exchange)\b/i.test(query)) {
    return result("Our returns page explains which items are eligible and how to request a return.", { href: "/returns-policy", label: "Read returns policy" });
  }
  if (/\b(shipping|delivery|dispatch)\b/i.test(query)) {
    return result("See the shipping policy for delivery options and charges. Large uniform orders may need a separate quote.", { href: "/shipping-policy", label: "Read shipping policy" });
  }
  if (/\b(bulk|quote|custom|tailor(?:ing)?)\b.*\buniforms?\b|\buniforms?\b.*\b(bulk|quote|custom)\b/i.test(query)) {
    return result("For bulk school or college uniforms, share your institution, garment quantities, sizes, and required date.", { href: "/support?subject=uniforms", label: "Request a uniform quote" });
  }
  if (/\b(address|where.*store|location|outlet|visit.*store)\b/i.test(query)) {
    return result("Shri Radha Creation has outlets at Sanjay Place and Raja Ki Mandi in Agra.", { href: "/#stores", label: "Get store directions" });
  }
  if (/^(hi|hello|hey|namaste|help|who are you|what can you do)[!.?\s]*$/i.test(query)) {
    return result("Hi! I'm the Shri Radha Creation shopping assistant. I can find outfits and uniforms, compare prices, or help you check your order.");
  }

  const previous = req.history?.findLast((message) => message.role === "user")?.content ?? "";
  const queryTerms = terms(query);
  const productTerms = queryTerms.length ? queryTerms : terms(previous);
  const maxPrice = budget(query) ?? (/\b(those|them|options|other|cheaper)\b/i.test(query) ? budget(previous) : null);
  const catalog: ProductWithDetails[] = await getProducts({ market });
  const matches = catalog.map((product) => {
    const naming = new Set(terms(`${product.name} ${product.category?.name ?? ""}`));
    const description = new Set(terms(product.description ?? ""));
    const score = productTerms.reduce((sum, term) => sum + (naming.has(term) ? 4 : description.has(term) ? 1 : 0), 0);
    return { score, product, recommendation: mapProductToRecommendation(product, market) };
  }).filter(({ score, recommendation, product }) =>
    (!productTerms.length || score > 0) && (maxPrice === null || (market === "GB" ? product.price_gbp : product.price_inr) <= maxPrice)
  ).sort((a, b) => b.score - a.score || Number(b.recommendation.inStock) - Number(a.recommendation.inStock))
    .slice(0, 5).map(({ recommendation }) => recommendation);

  recordAiTelemetryEvent({ sessionId: req.sessionId, market, topic: "Catalog search", isRecommendation: matches.length > 0 });
  const provider = resolveActiveProvider();
  const fallback = matches.length
    ? { ...result(`I found ${matches.length} ${matches.length === 1 ? "match" : "matches"}${maxPrice !== null ? ` up to ${formatAiCurrency(maxPrice, market)}` : ""}. Open a product to check sizes, colors, and availability.`), products: matches }
    : result("I couldn't find a catalog match. Try a garment type such as lehenga, co-ord, or school uniform.", { href: "/products", label: "Browse the catalog" });

  if (provider === "catalog") return fallback;
  try {
    return { ...fallback, provider, reply: await streamModel(provider, query, matches, onDelta, signal) };
  } catch {
    return fallback;
  }
}
