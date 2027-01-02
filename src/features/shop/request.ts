const errorCodes = [
  "store_exists",
  "store_not_found",
  "slug_taken",
  "slug_reserved",
  "no_products",
  "store_closed",
  "product_not_found",
  "category_not_found",
  "page_not_found",
  "page_limit",
  "category_exists",
  "category_limit",
  "order_not_found",
  "draft_not_found",
  "design_rejected",
  "invalid_status",
  "subscription_required",
  "invalid_request",
  "database_unavailable",
  "unauthorized",
] as const;

export type ErrorCode = (typeof errorCodes)[number] | "default";

export type ApiResult<T> = { ok: true; data: T } | { ok: false; code: ErrorCode; fields: string[] };

export function toErrorCode(value: unknown): ErrorCode {
  return errorCodes.find((code) => code === value) ?? "default";
}

// "photos.0" and "photos" both mean the photos field.
export function toFieldNames(errors: unknown): string[] {
  if (!Array.isArray(errors)) {
    return [];
  }

  return errors.map((error: { path?: unknown }) => String(error?.path ?? "").split(/[.,]/)[0]);
}

export async function sendRequest<T>(
  path: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const result = (await response.json().catch(() => null)) as
      | (T & { code?: unknown; errors?: unknown })
      | null;

    if (response.ok) {
      return { ok: true, data: result as T };
    }

    return { ok: false, code: toErrorCode(result?.code), fields: toFieldNames(result?.errors) };
  } catch {
    return { ok: false, code: "default", fields: [] };
  }
}
