import type { CategoryResult } from "./service";

const failures = {
  store_not_found: { status: 404, error: "Store not found." },
  category_not_found: { status: 404, error: "Category not found." },
  category_exists: { status: 409, error: "The store already has a category with this name." },
  category_limit: { status: 409, error: "The store has as many categories as it can have." },
  invalid_request: { status: 400, error: "Invalid request." },
} as const;

export function categoryResultResponse<Value>(result: CategoryResult<Value>, toBody: (value: Value) => object, successStatus = 200): Response {
  if (result.ok) {
    return Response.json(toBody(result.value), { status: successStatus });
  }

  const { status, error } = failures[result.code];
  const errors = result.code === "invalid_request" ? { errors: result.errors } : {};

  return Response.json({ error, code: result.code, ...errors }, { status });
}
