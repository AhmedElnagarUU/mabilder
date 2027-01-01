import type { OrderResult, PlaceOrderResult } from "./service";

const failureStatus = {
  store_not_found: 404,
  page_not_found: 404,
  order_not_found: 404,
  invalid_status: 409,
  price_changed: 409,
  out_of_stock: 409,
  rate_limited: 429,
  invalid_request: 400,
} as const;

const failureMessage = {
  store_not_found: "Store not found.",
  page_not_found: "Page not found.",
  order_not_found: "Order not found.",
  invalid_status: "The order cannot move to this status.",
  price_changed: "The price changed. Check your order again.",
  out_of_stock: "Some products are out of stock.",
  rate_limited: "Too many orders. Try again later.",
  invalid_request: "Invalid request.",
} as const;

export function orderResultResponse<Value>(
  result: OrderResult<Value> | PlaceOrderResult,
  toBody: (value: Value) => object,
  successStatus = 200,
): Response {
  if (result.ok) {
    return Response.json(toBody(result.value as Value), { status: successStatus });
  }

  const errors = result.code === "invalid_request" ? { errors: result.errors } : {};
  const productIds = result.code === "out_of_stock" ? { productIds: result.productIds } : {};

  return Response.json(
    { error: failureMessage[result.code], code: result.code, ...errors, ...productIds },
    { status: failureStatus[result.code] },
  );
}
