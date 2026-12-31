import type { ProductResult } from "./service";

const failureStatus = {
  store_not_found: 404,
  product_not_found: 404,
  invalid_request: 400,
} as const;

const failureMessage = {
  store_not_found: "Store not found.",
  product_not_found: "Product not found.",
  invalid_request: "Invalid request.",
} as const;

export function productResultResponse<Value>(
  result: ProductResult<Value>,
  toBody: (value: Value) => object,
  successStatus = 200,
): Response {
  if (result.ok) {
    return Response.json(toBody(result.value), { status: successStatus });
  }

  const errors = result.code === "invalid_request" ? { errors: result.errors } : {};

  return Response.json(
    { error: failureMessage[result.code], code: result.code, ...errors },
    { status: failureStatus[result.code] },
  );
}
