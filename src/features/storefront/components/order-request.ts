// Sends one order and turns every answer into one of the results the checkout can show.
import type { PlacedOrder, PlaceOrderInput } from "../../orders/types";

export const checkoutFields = ["name", "phone", "governorate", "city", "address", "note"] as const;
export type CheckoutField = (typeof checkoutFields)[number];

export type OrderResult =
  | { code: "placed"; order: PlacedOrder }
  | { code: "price_changed" | "rate_limited" | "store_not_found" | "network" | "failed" }
  | { code: "out_of_stock"; productIds: string[] }
  | { code: "invalid_request"; fields: CheckoutField[] };

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

// Reads field names from either a list of issues with paths or an object keyed by path.
function invalidFields(errors: unknown): CheckoutField[] {
  const paths = Array.isArray(errors)
    ? errors.map((issue) => {
        const path = (issue as { path?: unknown } | null)?.path;
        return Array.isArray(path) ? path.join(".") : String(path ?? issue);
      })
    : Object.keys((errors ?? {}) as object);

  return checkoutFields.filter((field) =>
    paths.some((path) => path === field || path.endsWith(`.${field}`)),
  );
}

export function sendOrder(slug: string, input: PlaceOrderInput): Promise<OrderResult> {
  return sendOrderTo(`/api/public/stores/${encodeURIComponent(slug)}/orders`, input);
}

// A landing page sends its orders to its own address and gets the same answers.
export async function sendOrderTo(url: string, input: object): Promise<OrderResult> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const body = await response.json();

    if (response.ok) {
      return { code: "placed", order: body.order };
    }

    switch (body.code) {
      case "price_changed":
      case "rate_limited":
      case "store_not_found":
        return { code: body.code };
      case "page_not_found":
        return { code: "store_not_found" };
      case "out_of_stock":
        return { code: "out_of_stock", productIds: strings(body.productIds ?? body.errors) };
      case "invalid_request":
        return { code: "invalid_request", fields: invalidFields(body.errors) };
      default:
        return { code: "failed" };
    }
  } catch {
    return { code: "network" };
  }
}
