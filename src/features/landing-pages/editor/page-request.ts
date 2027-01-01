import { toErrorCode, type ErrorCode } from "@/features/shop/request";
import type { MissingPart } from "../types";

const pageCodes = [
  "page_not_found", "page_limit", "page_changed", "slug_taken", "slug_reserved", "not_ready", "nothing_to_undo",
] as const;

export type PageCode = (typeof pageCodes)[number];
export type PageErrorCode = PageCode | ErrorCode;

export type PageFailure = { ok: false; code: PageErrorCode; paths: string[]; missing: MissingPart[] };
export type PageResult<T> = { ok: true; data: T } | PageFailure;

type ErrorBody = { code?: unknown; errors?: { path?: unknown }[]; missing?: MissingPart[] } | null;

export function isPageCode(code: PageErrorCode): code is PageCode {
  return (pageCodes as readonly string[]).includes(code);
}

function toFailure(body: ErrorBody): PageFailure {
  return {
    ok: false,
    code: pageCodes.find((code) => code === body?.code) ?? toErrorCode(body?.code),
    paths: (body?.errors ?? []).map((error) => String(error.path ?? "")),
    missing: body?.missing ?? [],
  };
}

// The page API. Unlike the store's requests, a failure can say what is missing.
export async function sendPageRequest<T>(
  path: string,
  method: "GET" | "POST" | "PATCH" | "DELETE",
  body?: object,
): Promise<PageResult<T>> {
  try {
    const response = await fetch(path, {
      method,
      headers: body && { "content-type": "application/json" },
      body: body && JSON.stringify(body),
    });
    const result: unknown = await response.json().catch(() => null);

    return response.ok ? { ok: true, data: result as T } : toFailure(result as ErrorBody);
  } catch {
    return toFailure(null);
  }
}
