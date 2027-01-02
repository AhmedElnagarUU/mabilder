import type { StorePageResult } from "./service";

const failures = {
  store_not_found: { status: 404, error: "Store not found." },
  page_not_found: { status: 404, error: "Page not found." },
  page_limit: { status: 409, error: "The store has as many pages as it can have." },
  invalid_request: { status: 400, error: "Invalid request." },
} as const;

export function storePageResultResponse<Value>(result: StorePageResult<Value>, toBody: (value: Value) => object, successStatus = 200): Response {
  if (result.ok) {
    return Response.json(toBody(result.value), { status: successStatus });
  }

  const { status, error } = failures[result.code];
  const errors = result.code === "invalid_request" ? { errors: result.errors } : {};

  return Response.json({ error, code: result.code, ...errors }, { status });
}
