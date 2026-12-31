export type AdminResult<T> = { ok: true; data: T } | { ok: false; error: string };

const fallback = "The change failed. Try again.";

// The admin API answers with an English sentence that can be shown as it is.
export async function postAdmin<T = unknown>(path: string, body?: unknown): Promise<AdminResult<T>> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const data = (await response.json()) as T & { error?: string };

    return response.ok ? { ok: true, data } : { ok: false, error: data.error ?? fallback };
  } catch {
    return { ok: false, error: fallback };
  }
}
