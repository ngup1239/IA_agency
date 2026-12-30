import { aiAvailable, AiError, publicAiError, streamText } from "@/lib/ai/provider";
import { buildChatMessages, parseChatHistory } from "@/lib/ai/chat-prompt";
import { getKnowledge, retrieve } from "@/lib/ai/knowledge";
import { clientAddress, crossSiteRequest, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const jsonHeaders = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  if (!aiAvailable()) {
    return Response.json({ error: "The AI assistant isn’t available right now. Please use the contact form or email us.", unavailable: true }, { status: 503, headers: jsonHeaders });
  }

  if (crossSiteRequest(request)) {
    return Response.json({ error: "Request not allowed." }, { status: 403, headers: jsonHeaders });
  }

  const address = clientAddress(request);
  const perMinute = rateLimit("chat-minute", address, 8, 60_000);
  if (!perMinute.allowed) return tooManyRequests(perMinute.retryAfterSeconds);
  const perHour = rateLimit("chat-hour", address, 80, 3_600_000);
  if (!perHour.allowed) return tooManyRequests(perHour.retryAfterSeconds, "You’ve reached the hourly chat limit. Please try again later or contact us directly.");

  let raw: string;
  try {
    raw = await request.text();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400, headers: jsonHeaders });
  }
  if (raw.length > 24_000) return Response.json({ error: "Your message is too long." }, { status: 413, headers: jsonHeaders });

  let history: ReturnType<typeof parseChatHistory> = null;
  try {
    history = parseChatHistory((JSON.parse(raw) as { messages?: unknown }).messages);
  } catch {
    history = null;
  }
  if (!history) return Response.json({ error: "Please send a message of up to 1,000 characters." }, { status: 400, headers: jsonHeaders });

  const lastUserMessages = history.filter((message) => message.role === "user").slice(-2).map((message) => message.content).join(" ");
  const context = retrieve(await getKnowledge(), lastUserMessages);
  const messages = buildChatMessages(history, context);

  const iterator = streamText(messages, { maxTokens: 600, temperature: 0.3 })[Symbol.asyncIterator]();
  let first: IteratorResult<string>;
  try {
    first = await iterator.next();
  } catch (error) {
    const failure = publicAiError(error);
    return Response.json({ error: failure.message }, { status: failure.status, headers: jsonHeaders });
  }
  if (first.done) return Response.json({ error: "The AI service returned no answer. Please try again." }, { status: 502, headers: jsonHeaders });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: object) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        send({ type: "delta", text: first.value });
        for (;;) {
          const next = await iterator.next();
          if (next.done) break;
          send({ type: "delta", text: next.value });
        }
        send({ type: "done", sources: context.filter((chunk) => chunk.url).map((chunk) => ({ title: chunk.title, url: chunk.url })).slice(0, 3) });
      } catch (error) {
        send({ type: "error", error: error instanceof AiError ? publicAiError(error).message : "The response was interrupted. Please try again." });
      } finally {
        controller.close();
      }
    },
    cancel() {
      iterator.return?.(undefined);
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform", "X-Content-Type-Options": "nosniff" } });
}
