import type { PageResult } from "./service";

const failureStatus = {
  page_not_found: 404,
  store_not_found: 404,
  product_not_found: 404,
  page_limit: 409,
  page_changed: 409,
  slug_taken: 409,
  slug_reserved: 422,
  nothing_to_undo: 409,
  not_ready: 409,
  invalid_request: 400,
} as const;

const failureMessage = {
  page_not_found: "Page not found.",
  store_not_found: "Store not found.",
  product_not_found: "Product not found.",
  page_limit: "This account already has the most pages it can have.",
  page_changed: "The page was changed somewhere else. Open it again.",
  slug_taken: "This page address is taken.",
  slug_reserved: "This page address is reserved.",
  nothing_to_undo: "There is no earlier version.",
  not_ready: "Something is missing before this page can be online.",
  invalid_request: "Invalid request.",
} as const;

export function pageResultResponse<Value>(
  result: PageResult<Value>,
  toBody: (value: Value) => object,
  successStatus = 200,
): Response {
  if (result.ok) {
    return Response.json(toBody(result.value), { status: successStatus });
  }

  const errors = result.code === "invalid_request" ? { errors: result.errors } : {};
  const missing = result.code === "not_ready" ? { missing: result.missing } : {};

  return Response.json(
    { error: failureMessage[result.code], code: result.code, ...errors, ...missing },
    { status: failureStatus[result.code] },
  );
}
