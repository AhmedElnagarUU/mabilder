import { databaseErrorResponse } from "../../shared/db/errors";
import { subscriptionRequiredResponse } from "../billing/require-access";
import type { StoreResult } from "./service";

const failureStatus = {
  store_not_found: 404,
  store_exists: 409,
  slug_taken: 409,
  slug_reserved: 422,
  no_products: 409,
  store_closed: 403,
  invalid_request: 400,
} as const;

const failureMessage = {
  store_not_found: "Store not found.",
  store_exists: "This account already has a store.",
  slug_taken: "This store address is taken.",
  slug_reserved: "This store address is reserved.",
  no_products: "Add a visible product before publishing.",
  store_closed: "BOCHKE closed this store.",
  invalid_request: "Invalid request.",
} as const;

export function storeResultResponse<Value>(
  result: StoreResult<Value>,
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

// Shared by the store, product and order routes.
export function storeErrorResponse(error: unknown): Response {
  if (error instanceof SyntaxError) {
    return Response.json({ error: "Invalid request.", code: "invalid_request" }, { status: 400 });
  }

  const known = subscriptionRequiredResponse(error) ?? databaseErrorResponse(error);

  if (known) {
    return known;
  }

  console.error(error);
  return Response.json({ error: "Something went wrong.", code: "save_failed" }, { status: 500 });
}
