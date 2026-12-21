import { Request, Response, NextFunction } from "express";

// Small in-memory limit for POST /api/auth/demo: each call creates a user,
// so one IP may create at most MAX_PER_WINDOW demo accounts per hour.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 10;

const hits = new Map<string, number[]>();

export const demoRateLimit = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const key = req.ip || "unknown";
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    res
      .status(429)
      .json({ error: "Too many demo accounts, try again in an hour" });
    return;
  }

  recent.push(now);
  hits.set(key, recent);
  next();
};
