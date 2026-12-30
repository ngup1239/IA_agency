type Bucket = { count: number; resetAt: number };

const stores = new Map<string, Map<string, Bucket>>();
const maxKeysPerStore = 10_000;

/**
 * Fixed-window, in-memory limiter. State lives in a single Node process, which matches a
 * single Render web service instance. Use a shared store (for example Redis) before scaling out.
 */
export function rateLimit(scope: string, key: string, limit: number, windowMs: number) {
  const now = Date.now();
  let store = stores.get(scope);
  if (!store) {
    store = new Map();
    stores.set(scope, store);
  }

  if (store.size >= maxKeysPerStore) {
    for (const [storedKey, bucket] of store) if (bucket.resetAt <= now) store.delete(storedKey);
    if (store.size >= maxKeysPerStore) store.clear();
  }

  const current = store.get(key);
  if (!current || current.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }
  current.count += 1;
  return { allowed: current.count <= limit, retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)) };
}

/** Best-effort client address behind a trusted proxy such as Render's load balancer. */
export function clientAddress(request: Request) {
  const hops = Math.max(1, Number(process.env.TRUSTED_PROXY_HOPS ?? 1) || 1);
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").map((part) => part.trim()).filter(Boolean) ?? [];
  if (forwarded.length) return forwarded[Math.max(0, forwarded.length - hops)];
  return request.headers.get("x-real-ip") ?? "unknown";
}

export function tooManyRequests(retryAfterSeconds: number, message = "You’re sending requests too quickly. Please wait a moment and try again.") {
  return Response.json({ error: message }, { status: 429, headers: { "Retry-After": String(retryAfterSeconds), "Cache-Control": "no-store" } });
}

/** Rejects cross-site browser requests; non-browser clients without an Origin header are handled by rate limits. */
export function crossSiteRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const allowed = new Set([request.headers.get("host"), request.headers.get("x-forwarded-host"), process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL).host : null]);
    return !allowed.has(new URL(origin).host);
  } catch {
    return true;
  }
}
