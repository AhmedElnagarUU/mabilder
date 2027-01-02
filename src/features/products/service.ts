import { requireAccess } from "../billing/require-access";
import { clearStoreCache } from "../stores/cache";
import { getOwnerStore, invalidFromZod, type InvalidResult } from "../stores/service";
import type { Store } from "../stores/types";
import {
  decrementStock,
  countProductRecords,
  countProductsPerStore,
  deleteProductRecord,
  existsActiveProduct,
  findActiveProductsById,
  findProduct,
  findProducts,
  incrementStock,
  insertProduct,
  replaceCategory,
  replaceCategoryProducts,
  updateProductRecord,
  type ProductCounts,
  type ProductUpdate,
} from "./repository";
import { productInputSchema, stockBeforeSchema, type Product, type PublicProduct } from "./types";

export type ProductResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: "store_not_found" | "product_not_found" }
  | InvalidResult;

const storeNotFound = { ok: false, code: "store_not_found" } as const;
const productNotFound = { ok: false, code: "product_not_found" } as const;

export async function getOwnerProducts(
  ownerId: string,
): Promise<{ store: Store; products: Product[] } | null> {
  const store = await getOwnerStore(ownerId);
  return store ? { store, products: await findProducts(store.id) } : null;
}

// What a look is chosen by: how many products customers see, and the photo of the first they can buy.
export type Showcase = { count: number; photo: string | null };

export async function getShowcase(storeId: string): Promise<Showcase> {
  const products = await listPublicProducts(storeId);
  return { count: products.length, photo: products.find((product) => !product.soldOut)?.photos[0] ?? null };
}

export type ProductCategory = { name: string; count: number; photo: string };

// The category names the products hold, newest product first, hidden products too.
export async function listProductCategories(storeId: string): Promise<ProductCategory[]> {
  const found = new Map<string, ProductCategory>();

  for (const { category, photos } of await findProducts(storeId)) {
    const known = found.get(category);

    if (known) {
      known.count += 1;
    } else if (category) {
      found.set(category, { name: category, count: 1, photo: photos[0] });
    }
  }

  return [...found.values()];
}

// The caller clears the cached store.
export function moveProductsToCategory(storeId: string, from: string, to: string): Promise<void> {
  return replaceCategory(storeId, from, to);
}

// The caller clears the cached store.
export function setCategoryProducts(storeId: string, category: string, ids: string[]): Promise<void> {
  return replaceCategoryProducts(storeId, category, ids);
}

export async function getOwnerProduct(ownerId: string, productId: string): Promise<Product | null> {
  const store = await getOwnerStore(ownerId);
  return store ? findProduct(store.id, productId) : null;
}

export async function createProduct(ownerId: string, body: unknown): Promise<ProductResult<Product>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return storeNotFound;
  }

  const parsed = productInputSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const product = await insertProduct(store.id, parsed.data);
  clearStoreCache(store.slug);

  return { ok: true, value: product };
}

function splitStockBefore(body: unknown): { stockBefore: unknown; fields: unknown } {
  if (typeof body !== "object" || body === null) {
    return { stockBefore: undefined, fields: body };
  }

  const { stockBefore, ...fields } = body as Record<string, unknown>;
  return { stockBefore, fields };
}

// The search text is optional in an update: a screen that does not send it must not wipe it.
function keepUnsentSeo(input: ProductUpdate, sent: unknown): ProductUpdate {
  const names = typeof sent === "object" && sent !== null ? Object.keys(sent) : [];
  const update = { ...input };

  for (const name of ["seoTitle", "seoDescription"] as const) {
    if (!names.includes(name)) {
      delete update[name];
    }
  }

  return update;
}

export async function updateProduct(
  ownerId: string,
  productId: string,
  body: unknown,
): Promise<ProductResult<Product>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return productNotFound;
  }

  const { stockBefore, fields } = splitStockBefore(body);
  const parsed = productInputSchema.safeParse(fields);
  const before = stockBeforeSchema.safeParse(stockBefore);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  if (!before.success) {
    return invalidFromZod(before.error);
  }

  const product = await updateProductRecord(store.id, productId, keepUnsentSeo(parsed.data, fields), before.data);

  if (!product) {
    return productNotFound;
  }

  clearStoreCache(store.slug);

  return { ok: true, value: product };
}

export async function deleteProduct(ownerId: string, productId: string): Promise<ProductResult<true>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store || !(await deleteProductRecord(store.id, productId))) {
    return productNotFound;
  }

  clearStoreCache(store.slug);

  return { ok: true, value: true };
}

export function hasActiveProducts(storeId: string): Promise<boolean> {
  return existsActiveProduct(storeId);
}

// Fields are listed one by one so a new product field is never published by accident.
function toPublicProduct(product: Product): PublicProduct {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: product.price,
    oldPrice: product.oldPrice,
    sizes: product.sizes,
    category: product.category,
    photos: product.photos,
    seoTitle: product.seoTitle,
    seoDescription: product.seoDescription,
    soldOut: product.stock === 0,
  };
}

export async function listPublicProducts(storeId: string): Promise<PublicProduct[]> {
  const products = await findProducts(storeId, { active: true });
  return products.map(toPublicProduct);
}

export function findOrderableProducts(storeId: string, ids: string[]): Promise<Product[]> {
  return findActiveProductsById(storeId, ids);
}

export function reserveStock(
  storeId: string,
  productId: string,
  quantity: number,
): Promise<{ remaining: number } | null> {
  return decrementStock(storeId, productId, quantity);
}

export function returnStock(
  storeId: string,
  productId: string,
  quantity: number,
): Promise<{ remaining: number } | null> {
  return incrementStock(storeId, productId, quantity);
}

// Counts only, for the admin area.
export function countProductsByStore(storeIds: string[]): Promise<Map<string, ProductCounts>> {
  return countProductsPerStore(storeIds);
}

export function countAllProducts(): Promise<number> {
  return countProductRecords();
}
