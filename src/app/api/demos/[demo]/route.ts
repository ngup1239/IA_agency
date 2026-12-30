import { aiAvailable, completeText, publicAiError } from "@/lib/ai/provider";
import { demoIds, demos, parseModelJson, type DemoId } from "@/lib/ai/demos";
import { clientAddress, crossSiteRequest, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  return Response.json({ available: aiAvailable() }, { headers });
}

export async function POST(request: Request, { params }: { params: Promise<{ demo: string }> }) {
  const { demo } = await params;
  if (!(demoIds as readonly string[]).includes(demo)) return Response.json({ error: "Unknown demonstration." }, { status: 404, headers });
  const spec = demos[demo as DemoId];

  if (!aiAvailable()) {
    return Response.json({ error: "Live AI is not configured for this demonstration yet, so no result can be generated.", unavailable: true }, { status: 503, headers });
  }
  if (crossSiteRequest(request)) return Response.json({ error: "Request not allowed." }, { status: 403, headers });

  const address = clientAddress(request);
  const perMinute = rateLimit("demo-minute", address, 6, 60_000);
  if (!perMinute.allowed) return tooManyRequests(perMinute.retryAfterSeconds);
  const perHour = rateLimit("demo-hour", address, 40, 3_600_000);
  if (!perHour.allowed) return tooManyRequests(perHour.retryAfterSeconds, "You’ve reached the hourly demonstration limit. Please try again later.");

  const raw = await request.text().catch(() => "");
  if (raw.length > spec.maxInput + 2000) return Response.json({ error: "That input is too large." }, { status: 413, headers });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400, headers });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return Response.json({ error: "Invalid request." }, { status: 400, headers });

  const parsed = spec.parseInput(body as Record<string, unknown>);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400, headers });

  try {
    const content = await completeText(parsed.value, { json: true, maxTokens: spec.maxTokens, temperature: 0.4, timeoutMs: 30_000 });
    const result = spec.validateOutput(parseModelJson(content));
    if (!result) return Response.json({ error: "The AI returned a result we couldn’t read. Please try again." }, { status: 502, headers });
    return Response.json({ result }, { headers });
  } catch (error) {
    const failure = publicAiError(error);
    return Response.json({ error: failure.message }, { status: failure.status, headers });
  }
}
