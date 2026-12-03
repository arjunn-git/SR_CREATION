import { after, NextResponse } from "next/server";
import { z } from "zod";
import { processAiAssistantChat, checkAiRateLimit, recordAiConversation } from "@/lib/services/ai-assistant";
import type { AIChatStreamEvent } from "@/lib/types/ai";

const chatSchema = z.object({
  message: z.string().trim().min(1).max(1000),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).max(6).optional(),
  market: z.enum(["IN", "GB"]).optional(),
  sessionId: z.string().max(120).optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkAiRateLimit(ip)) {
    return NextResponse.json({ error: "Please wait a moment before sending another message." }, { status: 429 });
  }
  const input = chatSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return NextResponse.json({ error: "Enter a message of up to 1,000 characters." }, { status: 400 });
  }

  const run = async (onDelta?: (text: string) => void) => {
    const result = await processAiAssistantChat(input.data, onDelta, request.signal);
    after(() => {
      recordAiConversation({
        id: crypto.randomUUID(),
        sessionId: input.data.sessionId || "guest",
        actor: "Storefront shopper",
        ip: "",
        market: input.data.market === "GB" ? "GB" : "IN",
        query: input.data.message,
        reply: result.orderInfo ? "Customer checked an order." : result.reply,
        productsRecommended: result.products?.map((product) => ({ id: product.id, name: product.name, price: product.formattedPrice })),
        provider: result.provider,
        timestamp: new Date().toISOString(),
      });
    });
    return result;
  };

  if (!request.headers.get("accept")?.includes("application/x-ndjson")) {
    try {
      return NextResponse.json(await run());
    } catch {
      return NextResponse.json({ error: "I couldn't retrieve that information. Please try again." }, { status: 503 });
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = (event: AIChatStreamEvent) => {
        if (!request.signal.aborted) controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      };
      try {
        const response = await run((text) => emit({ type: "delta", text }));
        emit({ type: "result", response });
      } catch {
        emit({ type: "error", message: "I couldn't retrieve that information. Please try again." });
      } finally {
        if (!request.signal.aborted) controller.close();
      }
    },
  });
  return new Response(stream, { headers: {
    "Content-Type": "application/x-ndjson; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "X-Accel-Buffering": "no",
  } });
}
