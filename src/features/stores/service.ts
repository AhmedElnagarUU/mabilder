import { randomUUID } from "node:crypto";
import { cache } from "react";
import { z } from "zod";
import { isUserInactive } from "../auth/inactive";
import { requireAccess } from "../billing/require-access";
import { clearStoreCache } from "./cache";
import { storeDesignSchema, type DesignChoices } from "./design";
import { storeEndingSchema, type StoreEnding } from "./ending";
import { storeLogoSchema, type StoreLogo } from "./logo";
import {
  findStoreById,
  findStoreByOwner,
  findPublishedStoreAddresses,
  findStoreBySlug,
  findOtherDesignChoices,
  incrementOrderCount,
  insertStore,
  updateStoreRecord,
} from "./repository";
import { hasOtherScript, toSlugBase } from "./slug";
import { storeState } from "./state";
import { isReservedSlug } from "./store-url";
import { createStoreSchema, updateStoreSchema, type Store, type StoreLocale } from "./types";

const storeDesignChangeSchema = z
  .object({
    design: storeDesignSchema.nullable(),
    headline: updateStoreSchema.shape.headline.unwrap(),
    tagline: updateStoreSchema.shape.tagline.unwrap(),
    coverUrl: updateStoreSchema.shape.coverUrl.unwrap(),
    // Only given to bring back an earlier ready-style look.
    style: updateStoreSchema.shape.style,
    accent: updateStoreSchema.shape.accent,
    // Only given by the Customize page.
    logo: storeLogoSchema.nullable().optional(),
    ending: storeEndingSchema.optional(),
  })
  .strict();

const MAX_SLUG_LENGTH = 40;
const SUFFIX_LENGTH = 6;
const SLUG_ATTEMPTS = 5;

export type StoreIssue = { path: string; message: string };

export type InvalidResult = { ok: false; code: "invalid_request"; errors: StoreIssue[] };

export type StoreResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: "store_not_found" | "store_exists" | "slug_taken" | "slug_reserved" | "no_products" | "store_closed" }
  | InvalidResult;

export function toInvalid(errors: StoreIssue[]): InvalidResult {
  return { ok: false, code: "invalid_request", errors };
}

export function invalidFromZod(error: z.ZodError): InvalidResult {
  return toInvalid(
    error.issues.map((issue) => ({ path: issue.path.join(".") || "request", message: issue.message })),
  );
}

function withSuffix(base: string, fallback: string): string {
  const stem = base.slice(0, MAX_SLUG_LENGTH - SUFFIX_LENGTH).replace(/-+$/, "") || fallback;
  return `${stem}-${randomUUID().slice(0, SUFFIX_LENGTH - 1)}`;
}

// Landing pages make their addresses the same way, with their own reserved names.
export function slugCandidate(
  name: string,
  attempt: number,
  isReserved: (slug: string) => boolean,
  fallback: string,
): string {
  const base = toSlugBase(name);
  const slug = base.slice(0, MAX_SLUG_LENGTH).replace(/-+$/, "");
  const usable = attempt === 0 && !hasOtherScript(name) && slug.length >= 3 && !isReserved(slug);

  return usable ? slug : withSuffix(base, fallback);
}

// Read once per page, however many parts of the page ask for it.
export const getOwnerStore = cache((ownerId: string): Promise<Store | null> => findStoreByOwner(ownerId));

// A missing, unpublished or deactivated owner's store does not exist for customers.
export async function getPublishedStore(slug: string): Promise<Store | null> {
  const store = await findStoreBySlug(slug);

  if (!store || storeState(store) !== "open" || (await isUserInactive(store.ownerId))) {
    return null;
  }

  return store;
}

// The language of a store that is not open now, or null when there is no such store.
export async function getClosedStoreLocale(slug: string): Promise<StoreLocale | null> {
  const store = await findStoreBySlug(slug);
  return store && storeState(store) !== "open" && !(await isUserInactive(store.ownerId)) ? store.locale : null;
}

// The addresses search engines may list: published stores of active owners.
export async function listPublishedSlugs(): Promise<string[]> {
  const stores = await findPublishedStoreAddresses(1000);
  const inactive = await Promise.all(stores.map((store) => isUserInactive(store.ownerId)));

  return stores.filter((_, index) => !inactive[index]).map((store) => store.slug);
}

export async function createStore(ownerId: string, body: unknown): Promise<StoreResult<Store>> {
  await requireAccess(ownerId);

  if (await findStoreByOwner(ownerId)) {
    return { ok: false, code: "store_exists" };
  }

  const parsed = createStoreSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  for (let attempt = 0; attempt < SLUG_ATTEMPTS; attempt += 1) {
    const created = await insertStore(ownerId, slugCandidate(parsed.data.name, attempt, isReservedSlug, "store"), parsed.data);

    if (created === "store_exists") {
      return { ok: false, code: "store_exists" };
    }

    if (created !== "slug_taken") {
      // A "not found" page may already be cached for this address.
      clearStoreCache(created.slug);
      return { ok: true, value: created };
    }
  }

  return { ok: false, code: "slug_taken" };
}

export async function updateStore(
  ownerId: string,
  body: unknown,
  hasActiveProducts: (storeId: string) => Promise<boolean>,
): Promise<StoreResult<Store>> {
  await requireAccess(ownerId);

  const store = await findStoreByOwner(ownerId);

  if (!store) {
    return { ok: false, code: "store_not_found" };
  }

  const parsed = updateStoreSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { showTopLine, ...settings } = parsed.data;
  const { slug, published } = settings;

  if (slug !== undefined && slug !== store.slug && isReservedSlug(slug)) {
    return { ok: false, code: "slug_reserved" };
  }

  // Only the admin opens a store that the admin closed.
  if (published && store.closedReason) {
    return { ok: false, code: "store_closed" };
  }

  if (published && !store.published && !(await hasActiveProducts(store.id))) {
    return { ok: false, code: "no_products" };
  }

  // Choosing a ready style means leaving the design.
  const changes = settings.style ? { ...settings, design: null } : settings;
  const ending = showTopLine === undefined ? {} : { ending: { ...store.ending, top: { ...store.ending.top, hidden: !showTopLine } } };
  const updated = await updateStoreRecord(ownerId, { ...changes, ...ending });

  if (updated === "slug_taken") {
    return { ok: false, code: "slug_taken" };
  }

  if (!updated) {
    return { ok: false, code: "store_not_found" };
  }

  clearStoreCache(store.slug);

  if (updated.slug !== store.slug) {
    clearStoreCache(updated.slug);
  }

  return { ok: true, value: updated };
}

export function getStoreById(storeId: string): Promise<Store | null> {
  return findStoreById(storeId);
}

// The choices of other published stores' designs, without saying whose they are.
export function listOtherDesignChoices(storeId: string): Promise<DesignChoices[]> {
  return findOtherDesignChoices(storeId, 200);
}

// For the design flow only, which has checked the design; an owner's own save cannot set one.
export async function setStoreDesign(ownerId: string, body: unknown): Promise<StoreResult<Store>> {
  await requireAccess(ownerId);

  const parsed = storeDesignChangeSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const updated = await updateStoreRecord(ownerId, parsed.data);

  if (updated === "slug_taken" || !updated) {
    return { ok: false, code: "store_not_found" };
  }

  clearStoreCache(updated.slug);

  return { ok: true, value: updated };
}

async function setStorePart(ownerId: string, part: Pick<Partial<Store>, "logo" | "ending">): Promise<StoreResult<Store>> {
  await requireAccess(ownerId);
  const updated = await updateStoreRecord(ownerId, part);

  if (updated === "slug_taken" || !updated) {
    return { ok: false, code: "store_not_found" };
  }

  clearStoreCache(updated.slug);

  return { ok: true, value: updated };
}

export function setStoreLogo(ownerId: string, logo: StoreLogo | null): Promise<StoreResult<Store>> {
  return setStorePart(ownerId, { logo });
}

export async function setStoreEnding(ownerId: string, ending: StoreEnding): Promise<StoreResult<Store>> {
  const parsed = storeEndingSchema.safeParse(ending);
  return parsed.success ? setStorePart(ownerId, { ending: parsed.data }) : invalidFromZod(parsed.error);
}

// Always above usedBefore: the numbers the seller's landing pages used while there was no store.
export function takeOrderNumber(storeId: string, usedBefore: number): Promise<number> {
  return incrementOrderCount(storeId, usedBefore);
}
