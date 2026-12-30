const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 20;

const buckets = new Map<string, number[]>();

/**
 * Lightweight per-account sliding-window limiter for API routes.
 * Complements PostgreSQL RPC throttles and protects LLM quota on failed requests.
 */
export function checkAssistantRateLimit(userId: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;
  const recent = (buckets.get(userId) ?? []).filter((ts) => ts > windowStart);

  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000),
    );
    buckets.set(userId, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  buckets.set(userId, recent);

  // Prevent unbounded growth on long-lived instances.
  if (buckets.size > 5000) {
    for (const [key, timestamps] of buckets) {
      if (timestamps.every((ts) => ts <= windowStart)) {
        buckets.delete(key);
      }
    }
  }

  return { allowed: true, retryAfterSeconds: 0 };
}
