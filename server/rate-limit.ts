import type { Request, Response, NextFunction } from "express";

type Bucket = { count: number; resetAt: number };

export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  message?: string;
}) {
  const buckets = new Map<string, Bucket>();

  return function rateLimiter(req: Request, res: Response, next: NextFunction) {
    const key = req.ip ?? req.socket.remoteAddress ?? "unknown";
    const now = Date.now();

    buckets.forEach((v, k) => {
      if (v.resetAt <= now) buckets.delete(k);
    });

    const bucket = buckets.get(key);
    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      return next();
    }

    bucket.count += 1;
    if (bucket.count > options.max) {
      const retryInSec = Math.ceil((bucket.resetAt - now) / 1000);
      return res.status(429).json({
        message:
          options.message ??
          `Too many requests. Please try again in ${retryInSec}s.`,
      });
    }

    next();
  };
}
