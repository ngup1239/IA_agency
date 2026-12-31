export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export type AiFailureKind = "unavailable" | "rate_limited" | "timeout" | "provider" | "budget";

export class AiError extends Error {
  constructor(public kind: AiFailureKind, message: string) {
    super(message);
  }
}

type AiConfig = { provider: string; baseUrl: string; apiKey: string; model: string; headers: Record<string, string> };

/**
 * Provider settings come only from server environment variables.
 * AI_PROVIDER=github-models (default) uses GitHub Models; AI_PROVIDER=openai-compatible works with any
 * service exposing /chat/completions (OpenAI, OpenRouter, Azure OpenAI-compatible gateways, local Ollama, ...).
 */
export function getAiConfig(): AiConfig | null {
  const provider = (process.env.AI_PROVIDER ?? "github-models").trim().toLowerCase();
  const apiKey = process.env.AI_API_KEY?.trim() || (provider === "github-models" ? process.env.GITHUB_MODELS_TOKEN?.trim() : undefined);
  if (!apiKey) return null;

  if (provider === "github-models") {
    return {
      provider,
      apiKey,
      baseUrl: (process.env.AI_BASE_URL ?? "https://models.github.ai/inference").replace(/\/$/, ""),
      model: process.env.AI_MODEL?.trim() || "openai/gpt-4.1-mini",
      headers: { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
    };
  }

  const baseUrl = process.env.AI_BASE_URL?.trim();
  const model = process.env.AI_MODEL?.trim();
  if (!baseUrl || !model) return null;
  return { provider, apiKey, baseUrl: baseUrl.replace(/\/$/, ""), model, headers: {} };
}

export function aiAvailable() {
  return getAiConfig() !== null;
}

const budget = { day: "", used: 0 };

/** Global daily cap so automated abuse cannot create unbounded provider usage. */
export function consumeDailyBudget() {
  const limit = Number(process.env.AI_DAILY_REQUEST_LIMIT ?? 1500);
  const day = new Date().toISOString().slice(0, 10);
  if (budget.day !== day) {
    budget.day = day;
    budget.used = 0;
  }
  if (budget.used >= limit) return false;
  budget.used += 1;
  return true;
}

async function request(messages: ChatMessage[], options: { stream: boolean; json?: boolean; maxTokens: number; temperature: number; timeoutMs: number }) {
  const config = getAiConfig();
  if (!config) throw new AiError("unavailable", "AI is not configured.");
  if (!consumeDailyBudget()) throw new AiError("budget", "The daily AI usage limit has been reached.");

  let response: Response;
  try {
    response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${config.apiKey}`, ...config.headers },
      body: JSON.stringify({
        model: config.model,
        messages,
        stream: options.stream,
        max_tokens: options.maxTokens,
        temperature: options.temperature,
        ...(options.json ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(options.timeoutMs),
    });
  } catch (error) {
    if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) throw new AiError("timeout", "The AI provider timed out.");
    throw new AiError("provider", "The AI provider could not be reached.");
  }

  if (!response.ok) {
    console.error("AI provider returned an error", response.status, (await response.text().catch(() => "")).slice(0, 300));
    if (response.status === 429) throw new AiError("rate_limited", "The AI provider is rate limiting requests.");
    throw new AiError("provider", `The AI provider returned status ${response.status}.`);
  }
  return response;
}

export async function completeText(messages: ChatMessage[], options: { json?: boolean; maxTokens?: number; temperature?: number; timeoutMs?: number } = {}) {
  const response = await request(messages, { stream: false, json: options.json, maxTokens: options.maxTokens ?? 900, temperature: options.temperature ?? 0.3, timeoutMs: options.timeoutMs ?? 30_000 });
  const data = await response.json().catch(() => null) as { choices?: { message?: { content?: string } }[] } | null;
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new AiError("provider", "The AI provider returned an empty response.");
  return content;
}

export async function* streamText(messages: ChatMessage[], options: { maxTokens?: number; temperature?: number; timeoutMs?: number } = {}): AsyncGenerator<string> {
  const response = await request(messages, { stream: true, maxTokens: options.maxTokens ?? 700, temperature: options.temperature ?? 0.3, timeoutMs: options.timeoutMs ?? 45_000 });
  if (!response.body) throw new AiError("provider", "The AI provider returned no stream.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newline: number;
      while ((newline = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, newline).trim();
        buffer = buffer.slice(newline + 1);
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") return;
        try {
          const delta = (JSON.parse(payload) as { choices?: { delta?: { content?: string } }[] }).choices?.[0]?.delta?.content;
          if (delta) yield delta;
        } catch {
          // Ignore keep-alive and malformed provider events.
        }
      }
    }
  } catch (error) {
    if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) throw new AiError("timeout", "The AI provider timed out.");
    throw new AiError("provider", "The AI response was interrupted.");
  } finally {
    reader.cancel().catch(() => undefined);
  }
}

export function publicAiError(error: unknown) {
  if (!(error instanceof AiError)) return { status: 500, message: "Something went wrong. Please try again." };
  switch (error.kind) {
    case "unavailable": return { status: 503, message: "The AI assistant isn’t available right now. Please use the contact form or email us." };
    case "budget": return { status: 503, message: "The AI assistant has reached its usage limit for today. Please try again tomorrow or contact us directly." };
    case "rate_limited": return { status: 503, message: "The AI service is busy. Please try again in a moment." };
    case "timeout": return { status: 504, message: "The AI service took too long to respond. Please try again." };
    default: return { status: 502, message: "The AI service had a problem. Please try again." };
  }
}
