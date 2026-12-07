import { createHash } from 'node:crypto';
import { isIP } from 'node:net';
import { connectDB } from '@/lib/db/mongodb';

/**
 * In-memory sliding-window rate limiter for sensitive API routes
 * Tracks request counts per client IP or custom key with automatic TTL cleanup
 */

interface RateLimitRecord {
  timestamps: number[];
  expiresAt: number;
}

const store = new Map<string, RateLimitRecord>();

// Clean up expired records every 60 seconds
if (typeof setInterval !== 'undefined') {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of store.entries()) {
      if (now > record.expiresAt) {
        store.delete(key);
      }
    }
  }, 60000);
  if (typeof timer === 'object' && timer !== null && 'unref' in timer) {
    (timer as { unref: () => void }).unref();
  }
}

/**
 * Extracts client IP address safely from standard proxy headers
 */
export function getClientIp(request: Request): string {
  return getTrustedClientIp(request) || '127.0.0.1';
}

export function getTrustedClientIp(request: Request): string | null {
  if (process.env.TRUST_PROXY_HEADERS !== 'true') return null;

  const forwarded = request.headers.get('x-forwarded-for');
  const forwardedIps = forwarded?.split(',').map((ip) => ip.trim()).filter(Boolean) || [];
  const candidates = forwardedIps.length
    ? [forwardedIps[forwardedIps.length - 1]]
    : [
        request.headers.get('cf-connecting-ip')?.trim() || '',
        request.headers.get('x-real-ip')?.trim() || '',
      ];

  for (const candidate of candidates) {
    if (isIP(candidate)) return candidate;
  }
  return null;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
}

export async function checkPersistentRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const windowStart = Math.floor(now / windowMs) * windowMs;
  const keyHash = createHash('sha256').update(key).digest('hex');
  const recordId = `${keyHash}:${windowStart}`;
  const collection = (await connectDB()).collection<{
    _id: string;
    count: number;
    expiresAt: Date;
  }>('admin_rate_limits');

  await collection.updateOne(
    { _id: recordId },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date(windowStart + windowMs * 2) },
    },
    { upsert: true }
  );
  const record = await collection.findOne({ _id: recordId }, { projection: { count: 1 } });
  if (!record) throw new Error('Persistent rate-limit counter could not be read.');

  const resetSeconds = Math.max(1, Math.ceil((windowStart + windowMs - now) / 1000));
  const allowed = record.count <= maxRequests;
  return {
    allowed,
    limit: maxRequests,
    remaining: Math.max(0, maxRequests - record.count),
    resetSeconds,
  };
}

/**
 * Enforces sliding-window rate limiting on a specific action/IP
 * @param key Unique identifier (e.g. `login:192.168.1.1`)
 * @param maxRequests Maximum allowed requests in the time window
 * @param windowSeconds Duration of the time window in seconds
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const cutoff = now - windowMs;

  let record = store.get(key);
  if (!record) {
    record = {
      timestamps: [],
      expiresAt: now + windowMs,
    };
    store.set(key, record);
  }

  // Filter out timestamps outside the current sliding window
  record.timestamps = record.timestamps.filter((ts) => ts > cutoff);
  record.expiresAt = now + windowMs;

  if (record.timestamps.length >= maxRequests) {
    const oldest = record.timestamps[0] || now;
    const resetSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return {
      allowed: false,
      limit: maxRequests,
      remaining: 0,
      resetSeconds,
    };
  }

  // Record this request
  record.timestamps.push(now);

  const remaining = Math.max(0, maxRequests - record.timestamps.length);
  return {
    allowed: true,
    limit: maxRequests,
    remaining,
    resetSeconds: windowSeconds,
  };
}

/**
 * Generates standard rate limit headers
 */
export function getRateLimitHeaders(result: RateLimitResult): HeadersInit {
  return {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(result.resetSeconds),
    ...(result.allowed ? {} : { 'Retry-After': String(result.resetSeconds) }),
  };
}

/**
 * Resets all rate limit buckets (useful for tests and administrative resets)
 */
export function resetRateLimits(): void {
  store.clear();
}
