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
  const apiKey = process.env.AI_API_KEY?.trim() || process.env.GEMINI_API_KEY?.trim() || (provider === "github-models" ? process.env.GITHUB_MODELS_TOKEN?.trim() : undefined);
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


  const baseUrl = process.env.AI_BASE_URL?.trim() || (provider === "openai-compatible" ? "https://generativelanguage.googleapis.com/v1beta/openai" : undefined);
  const model = process.env.AI_MODEL?.trim() || process.env.GEMINI_MODEL?.trim();
  if (!baseUrl || !model) return null;
  return { provider, apiKey, baseUrl: baseUrl.replace(/\/$/, ""), model, headers: {} };

