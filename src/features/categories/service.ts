import { requireAccess } from "../billing/require-access";
import { listProductCategories, moveProductsToCategory, setCategoryProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import { clearStoreCache } from "../stores/cache";
import { getOwnerStore, invalidFromZod, type InvalidResult } from "../stores/service";
import type { PublicCategory, Store } from "../stores/types";
import {
  deleteCategoryRecord, findCategories, findCategory, insertCategory, saveCategoryOrder, updateCategoryRecord,
} from "./repository";
import { freeSlug } from "../../shared/slug";
import {
  categoryOrderSchema, createCategorySchema, MAX_CATEGORIES, updateCategorySchema, type Category, type ListedCategory,
} from "./types";
import { unsavedCategories } from "./unsaved";

export type CategoryResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: "store_not_found" | "category_not_found" | "category_exists" | "category_limit" }
  | InvalidResult;

const storeNotFound = { ok: false, code: "store_not_found" } as const;
const notFound = { ok: false, code: "category_not_found" } as const;
const exists = { ok: false, code: "category_exists" } as const;

// The saved categories, after saving those that only products name so far.
async function readCategories(storeId: string): Promise<ListedCategory[]> {
  const [saved, used] = await Promise.all([findCategories(storeId), listProductCategories(storeId)]);
  const unsaved = unsavedCategories(saved, used.map(({ name }) => name));

  // One after the other: each takes the place after the last one.
  for (const category of unsaved) {
    await insertCategory(storeId, category);
  }

  const categories = unsaved.length > 0 ? await findCategories(storeId) : saved;

  return categories.map((category) => {
    const products = used.find(({ name }) => name === category.name);
    return { ...category, productCount: products?.count ?? 0, productPhoto: products?.photo ?? null };
  });
}

export async function getOwnerCategories(ownerId: string): Promise<{ store: Store; categories: ListedCategory[] } | null> {
  const store = await getOwnerStore(ownerId);
  return store && { store, categories: await readCategories(store.id) };
}

// Two names that differ only in capitals or spaces look the same to a customer.
function sameName(first: string, second: string): boolean {
  const plain = (name: string) => name.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  return plain(first) === plain(second);
}

export async function createCategory(ownerId: string, body: unknown): Promise<CategoryResult<Category>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return storeNotFound;
  }

  const parsed = createCategorySchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { productIds, ...input } = parsed.data;
  const categories = await readCategories(store.id);

  if (categories.length >= MAX_CATEGORIES) {
    return { ok: false, code: "category_limit" };
  }

  if (categories.some(({ name }) => sameName(name, input.name))) {
    return exists;
  }

  const slug = freeSlug(input.name, new Set(categories.map((category) => category.slug)));
  const category = await insertCategory(store.id, { ...input, slug });

  if (!category) {
    return exists;
  }

  if (productIds) {
    await setCategoryProducts(store.id, category.name, productIds);
  }

  clearStoreCache(store.slug);
  return { ok: true, value: category };
}

// A new name goes to its products too. Its address stays.
export async function updateCategory(ownerId: string, id: string, body: unknown): Promise<CategoryResult<Category>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);
  const before = store && (await findCategory(store.id, id));

  if (!store || !before) {
    return notFound;
  }

  const parsed = updateCategorySchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { productIds, ...changes } = parsed.data;
  const { name } = changes;

  if (name !== undefined && (await readCategories(store.id)).some((other) => other.id !== id && sameName(other.name, name))) {
    return exists;
  }

  const category = await updateCategoryRecord(store.id, id, changes);

  if (category === "taken") {
    return exists;
  }

  if (!category) {
    return notFound;
  }

  if (category.name !== before.name) {
    await moveProductsToCategory(store.id, before.name, category.name);
  }

  if (productIds) {
    await setCategoryProducts(store.id, category.name, productIds);
  }

  clearStoreCache(store.slug);
  return { ok: true, value: category };
}

// Its products stay in the store, without a category.
export async function deleteCategory(ownerId: string, id: string): Promise<CategoryResult<true>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);
  const category = store && (await findCategory(store.id, id));

  if (!store || !category) {
    return notFound;
  }

  // The products first: a product that still has the name would bring the category back.
  await moveProductsToCategory(store.id, category.name, "");
  await deleteCategoryRecord(store.id, id);
  clearStoreCache(store.slug);

  return { ok: true, value: true };
}

export async function orderCategories(ownerId: string, body: unknown): Promise<CategoryResult<true>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return storeNotFound;
  }

  const parsed = categoryOrderSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { ids } = parsed.data;
  const known = new Set((await findCategories(store.id)).map((category) => category.id));

  // The list was changed in another window.
  if (ids.length !== known.size || new Set(ids).size !== ids.length || !ids.every((id) => known.has(id))) {
    return notFound;
  }

  await saveCategoryOrder(store.id, ids);
  clearStoreCache(store.slug);

  return { ok: true, value: true };
}

// What customers see: no hidden category and no empty one. A product of a hidden category shows without it.
export async function withCategories(storeId: string, products: PublicProduct[]): Promise<{ categories: PublicCategory[]; products: PublicProduct[] }> {
  const saved = await findCategories(storeId);
  const all = [...saved, ...unsavedCategories(saved, products.map((product) => product.category))];
  const hidden = new Set(all.filter((category) => category.hidden).map(({ name }) => name));

  return {
    categories: all.flatMap(({ name, slug, photoUrl, description, seoTitle, seoDescription }) => {
      const first = hidden.has(name) ? undefined : products.find((product) => product.category === name);
      return first ? [{ name, slug, photoUrl: photoUrl ?? first.photos[0], description, seoTitle, seoDescription }] : [];
    }),
    products: products.map((product) => (hidden.has(product.category) ? { ...product, category: "" } : product)),
  };
}
