const hits = new Map<string, { n: number; t: number }>();

export function rateLimit(req: Request, limit = 20, windowMs = 60_000): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now - entry.t > windowMs) {
    hits.set(ip, { n: 1, t: now });
    return true;
  }
  entry.n += 1;
  return entry.n <= limit;
}
