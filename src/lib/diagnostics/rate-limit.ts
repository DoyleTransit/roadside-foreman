type RateBucket = {
  count: number;
  resetAt: number;
  lastRequestAt: number;
};

type RateLimitResult =
  | { allowed: true; remaining: number; resetAt: number }
  | { allowed: false; reason: string; remaining: 0; resetAt: number };

const buckets = new Map<string, RateBucket>();

const LIMITS = {
  guestSessionReplies: 4,
  ipHourlyRequests: 30,
  minimumRequestSpacingMs: 1800,
  windowMs: 60 * 60 * 1000,
  maxMessageLength: 2000,
  maxConversationMessages: 12,
};

function readKey(request: Request, name: string) {
  return request.headers.get(name)?.trim() ?? "";
}

export function getClientIp(request: Request) {
  const forwardedFor = readKey(request, "x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]?.trim() || "unknown";

  const realIp = readKey(request, "x-real-ip");
  if (realIp) return realIp;

  return "local";
}

function checkBucket(key: string, limit: number, now: number): RateLimitResult {
  const existing = buckets.get(key);
  const bucket =
    existing && existing.resetAt > now
      ? existing
      : { count: 0, resetAt: now + LIMITS.windowMs, lastRequestAt: 0 };

  if (now - bucket.lastRequestAt < LIMITS.minimumRequestSpacingMs) {
    buckets.set(key, bucket);
    return {
      allowed: false,
      reason: "Give it a second before sending another diagnostic request.",
      remaining: 0,
      resetAt: bucket.resetAt,
    };
  }

  if (bucket.count >= limit) {
    buckets.set(key, bucket);
    return {
      allowed: false,
      reason: "You hit the free diagnostic limit for now. Create an account or try again later.",
      remaining: 0,
      resetAt: bucket.resetAt,
    };
  }

  bucket.count += 1;
  bucket.lastRequestAt = now;
  buckets.set(key, bucket);

  return {
    allowed: true,
    remaining: Math.max(0, limit - bucket.count),
    resetAt: bucket.resetAt,
  };
}

export function checkDiagnosticRateLimit({
  request,
  guestSessionId,
  isSignedIn,
  latestMessage,
  messageCount,
}: {
  request: Request;
  guestSessionId: string;
  isSignedIn: boolean;
  latestMessage: string;
  messageCount: number;
}): RateLimitResult {
  const now = Date.now();
  const ip = getClientIp(request);

  if (latestMessage.length > LIMITS.maxMessageLength) {
    return {
      allowed: false,
      reason: "That message is too long for the first MVP. Shorten it to the main symptoms and what changed.",
      remaining: 0,
      resetAt: now + LIMITS.windowMs,
    };
  }

  if (messageCount > LIMITS.maxConversationMessages) {
    return {
      allowed: false,
      reason: "This case is getting long. Save it or start a fresh diagnosis before continuing.",
      remaining: 0,
      resetAt: now + LIMITS.windowMs,
    };
  }

  const ipResult = checkBucket(`ip:${ip}`, LIMITS.ipHourlyRequests, now);
  if (!ipResult.allowed) return ipResult;

  if (!isSignedIn) {
    return checkBucket(
      `guest:${guestSessionId || ip}`,
      LIMITS.guestSessionReplies,
      now,
    );
  }

  return ipResult;
}

