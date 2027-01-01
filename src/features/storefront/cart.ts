// The cart rules. Pure: no React, no browser. Only ids, sizes and quantities are stored;
// names and prices always come from the current products.
import type { PublicProduct } from "../products/types";
import { MAX_LINE_QUANTITY, MAX_ORDER_LINES } from "../orders/limits";

export type CartLine = { productId: string; size: string | null; quantity: number };

export type CartProduct = Pick<
  PublicProduct,
  "id" | "name" | "price" | "photos" | "sizes" | "soldOut"
>;

export function lineKey(line: Pick<CartLine, "productId" | "size">): string {
  return `${line.productId}:${line.size ?? ""}`;
}

function clampQuantity(quantity: number): number {
  return Math.min(Math.max(Math.trunc(quantity), 1), MAX_LINE_QUANTITY);
}

function isLine(value: unknown): value is CartLine {
  const line = value as CartLine | null;

  return (
    typeof line === "object" &&
    line !== null &&
    typeof line.productId === "string" &&
    line.productId !== "" &&
    (line.size === null || typeof line.size === "string") &&
    Number.isFinite(line.quantity) &&
    line.quantity >= 1
  );
}

// Adds to the line of the same product and size. A full cart stays as it is.
export function addLine(lines: CartLine[], added: CartLine): CartLine[] {
  const key = lineKey(added);

  if (lines.some((line) => lineKey(line) === key)) {
    return lines.map((line) =>
      lineKey(line) === key
        ? { ...line, quantity: clampQuantity(line.quantity + added.quantity) }
        : line,
    );
  }

  if (lines.length >= MAX_ORDER_LINES) {
    return lines;
  }

  return [...lines, { ...added, quantity: clampQuantity(added.quantity) }];
}

export function parseCart(raw: string | null): CartLine[] {
  if (!raw) {
    return [];
  }

  try {
    const value: unknown = JSON.parse(raw);

    if (!Array.isArray(value)) {
      return [];
    }

    return value
      .filter(isLine)
      .map(({ productId, size, quantity }) => ({ productId, size, quantity }))
      .reduce<CartLine[]>(addLine, []);
  } catch {
    return [];
  }
}

export function setQuantity(lines: CartLine[], key: string, quantity: number): CartLine[] {
  return lines.map((line) =>
    lineKey(line) === key ? { ...line, quantity: clampQuantity(quantity) } : line,
  );
}

export function removeLine(lines: CartLine[], key: string): CartLine[] {
  return lines.filter((line) => lineKey(line) !== key);
}

function stillExists(line: CartLine, products: CartProduct[]): boolean {
  const product = products.find((item) => item.id === line.productId);

  if (!product) {
    return false;
  }

  return product.sizes.length === 0
    ? line.size === null
    : line.size !== null && product.sizes.includes(line.size);
}

// Drops lines whose product or size is no longer in the store.
export function dropMissing(lines: CartLine[], products: CartProduct[]): CartLine[] {
  return lines.filter((line) => stillExists(line, products));
}

export function countItems(lines: CartLine[]): number {
  return lines.reduce((count, line) => count + line.quantity, 0);
}

// Sold-out and missing products are never counted. delivery is null, and not in the total, until the customer chose a place.
export function cartTotals(lines: CartLine[], products: CartProduct[], deliveryOf: (subtotal: number) => number | null) {
  const subtotal = lines.reduce((sum, line) => {
    const product = products.find((item) => item.id === line.productId);
    return product && !product.soldOut ? sum + product.price * line.quantity : sum;
  }, 0);

  const delivery = deliveryOf(subtotal);

  return { subtotal, delivery, total: subtotal + (delivery ?? 0) };
}
