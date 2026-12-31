import { productInputSchema, toStoredInput, type Product, type ProductInput } from "../products/types";
import { moneyToInput, parseMoney } from "../stores/money";
import type { StoreCurrency } from "../stores/types";
import { toFieldNames } from "./request";

// What the form holds: prices and stock stay text while the owner types.
export type ProductDraft = {
  photos: string[];
  name: string;
  price: string;
  stock: string;
  oldPrice: string;
  sizes: string[];
  category: string;
  description: string;
  active: boolean;
  seoTitle: string;
  seoDescription: string;
};

export function toProductDraft(product: Product | null, currency: StoreCurrency): ProductDraft {
  return {
    photos: product?.photos ?? [],
    name: product?.name ?? "",
    price: product ? moneyToInput(product.price, currency) : "",
    stock: product ? String(product.stock) : "1",
    oldPrice: product?.oldPrice ? moneyToInput(product.oldPrice, currency) : "",
    sizes: product?.sizes ?? [],
    category: product?.category ?? "",
    description: product?.description ?? "",
    active: product?.active ?? true,
    seoTitle: product?.seoTitle ?? "",
    seoDescription: product?.seoDescription ?? "",
  };
}

// The saved product, only switched off: other changes in the open form are not saved with it.
export function hiddenProduct(product: Product): ProductInput & { stockBefore: number } {
  return { ...toStoredInput(product), active: false, stockBefore: product.stock };
}

export function parseCount(input: string): number | null {
  const normalized = input.trim().replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
  return /^\d+$/.test(normalized) ? Number(normalized) : null;
}

export function readProductDraft(
  draft: ProductDraft,
  currency: StoreCurrency,
): { ok: true; input: ProductInput } | { ok: false; fields: string[] } {
  const oldPrice = draft.oldPrice.trim();
  const result = productInputSchema.safeParse({
    ...draft,
    price: parseMoney(draft.price, currency),
    stock: parseCount(draft.stock),
    // Unreadable text becomes NaN so that it is reported, not silently dropped.
    oldPrice: oldPrice ? (parseMoney(oldPrice, currency) ?? Number.NaN) : null,
  });

  return result.success
    ? { ok: true, input: result.data }
    : { ok: false, fields: toFieldNames(result.error.issues.map((issue) => ({ path: issue.path.join(".") }))) };
}
