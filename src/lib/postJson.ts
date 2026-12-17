type HttpError = Error & { status?: number };

export async function postJson<T>(
  url: string,
  body: Record<string, unknown>,
  demoMode: boolean,
  timeoutMs = 6000
): Promise<T> {
  const attempt = async (demo: boolean, ms: number): Promise<T> => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, demoMode: demo }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err: HttpError = new Error(
          typeof data?.error === "string" ? data.error : `HTTP ${res.status}`
        );
        err.status = res.status;
        throw err;
      }
      return data as T;
    } finally {
      clearTimeout(timer);
    }
  };

  try {
    return await attempt(demoMode, timeoutMs);
  } catch (e) {
    const status = (e as HttpError).status;
    // Real validation errors (400/403/422) should be shown to the user, not hidden
    if (status && status >= 400 && status < 500 && status !== 429) throw e;
    if (demoMode) throw e;
    return await attempt(true, 3000); // network / timeout / 5xx / rate-limit -> demo fallback
  }
}
