const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 25;

interface Bucket {
  timestamps: number[];
}

const globalBuckets = globalThis as unknown as {
  __h2hRateLimit?: Map<string, Bucket>;
};

const buckets = globalBuckets.__h2hRateLimit ?? new Map<string, Bucket>();
if (!globalBuckets.__h2hRateLimit) {
  globalBuckets.__h2hRateLimit = buckets;
}

export function checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = buckets.get(clientKey) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((t) => now - t < WINDOW_MS);

  if (bucket.timestamps.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = bucket.timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((WINDOW_MS - (now - oldest)) / 1000));
    buckets.set(clientKey, bucket);
    return { allowed: false, retryAfterSec };
  }

  bucket.timestamps.push(now);
  buckets.set(clientKey, bucket);
  return { allowed: true, retryAfterSec: 0 };
}
