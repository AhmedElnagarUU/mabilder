import { connectToDatabase } from "../../shared/db/mongoose";
import { isValidObjectId } from "mongoose";
import { designChoiceNames, storeDesignSchema, type DesignChoices, type StoreDesign } from "./design";
import { emptySeo, noPixels, pixelNames, type StorePixels, type StoreSeo } from "./marketing";
import { toEnding, type StoreEnding } from "./ending";
import { toShipping } from "./shipping-schema";
import { toLogo, type StoreLogo } from "./logo";
import { StoreModel, type StoreDocument } from "./model";
import type { StoreState } from "./state";
import type { CreateStoreInput, Store, UpdateStoreInput } from "./types";

type LeanStore = StoreDocument & { _id: { toString(): string }; createdAt: Date };

// What a save may change: the owner's fields, and the design, logo and ending which only the design flow sets.
export type StoreChanges = UpdateStoreInput & { design?: StoreDesign | null; logo?: StoreLogo | null; ending?: StoreEnding };

// Older stores have no closedReason; null matches those too.
const stateFilters: Record<StoreState, Record<string, unknown>> = {
  open: { published: true, closedReason: null },
  not_open: { published: false, closedReason: null },
  closed: { closedReason: { $ne: null } },
};

// Stores saved before SEO and pixels existed read as the defaults.
function toSeo(saved: Partial<StoreSeo> | null | undefined): StoreSeo {
  return {
    title: saved?.title ?? emptySeo.title,
    description: saved?.description ?? emptySeo.description,
    shareImageUrl: saved?.shareImageUrl ?? emptySeo.shareImageUrl,
    googleVerification: saved?.googleVerification ?? emptySeo.googleVerification,
  };
}

function toPixels(saved: Partial<StorePixels> | null | undefined): StorePixels {
  return Object.fromEntries(pixelNames.map((name) => [name, saved?.[name] ?? noPixels[name]])) as StorePixels;
}

// Dotted paths, so that one field is saved without replacing the others, also under parallel saves.
function toUpdate({ seo, pixels, ...fields }: StoreChanges): Record<string, unknown> {
  const update: Record<string, unknown> = { ...fields };

  for (const [group, values] of Object.entries({ seo, pixels })) {
    for (const [name, value] of Object.entries(values ?? {})) {
      if (value !== undefined) {
        update[`${group}.${name}`] = value;
      }
    }
  }

  return update;
}

// A saved design the parts no longer understand falls back to the ready style.
export function toDesign(saved: unknown): StoreDesign | null {
  return storeDesignSchema.safeParse(saved).data ?? null;
}

function toStore(document: LeanStore): Store {
  return {
    id: document._id.toString(),
    ownerId: document.ownerId,
    slug: document.slug,
    name: document.name,
    category: document.category,
    locale: document.locale,
    currency: document.currency,
    whatsapp: document.whatsapp,
    style: document.style,
    accent: document.accent ?? null,
    headline: document.headline ?? "",
    tagline: document.tagline ?? "",
    coverUrl: document.coverUrl ?? null,
    deliveryFee: document.deliveryFee,
    shipping: toShipping(document.shipping),
    published: document.published,
    closedReason: document.closedReason ?? null,
    showWhatsapp: document.showWhatsapp ?? true,
    seo: toSeo(document.seo),
    pixels: toPixels(document.pixels),
    design: toDesign(document.design),
    logo: toLogo(document.logo),
    ending: toEnding(document.ending),
    createdAt: document.createdAt.toISOString(),
  };
}

// The fields of the unique index a write collided with, or null for any other error.
export function duplicateKeyFields(error: unknown): string[] | null {
  const failure = error as { code?: unknown; keyPattern?: Record<string, unknown> } | null;
  return failure?.code === 11000 ? Object.keys(failure.keyPattern ?? {}) : null;
}

async function findStore(filter: Record<string, unknown>): Promise<Store | null> {
  await connectToDatabase();
  const document = (await StoreModel.findOne(filter).lean()) as unknown as LeanStore | null;

  return document ? toStore(document) : null;
}

export function findStoreByOwner(ownerId: string): Promise<Store | null> {
  return findStore({ ownerId });
}

export function findStoreBySlug(slug: string): Promise<Store | null> {
  return findStore({ slug });
}

export async function findStoreById(storeId: string): Promise<Store | null> {
  return isValidObjectId(storeId) ? findStore({ _id: storeId }) : null;
}

export async function insertStore(
  ownerId: string,
  slug: string,
  input: CreateStoreInput,
): Promise<Store | "store_exists" | "slug_taken"> {
  await connectToDatabase();
  // The unique indexes are what stops two stores, so they must exist before the first insert.
  await StoreModel.init();

  try {
    const created = await StoreModel.create({ ...input, ownerId, slug });
    return toStore(created.toObject() as unknown as LeanStore);
  } catch (error) {
    const fields = duplicateKeyFields(error);

    if (!fields) {
      throw error;
    }

    return fields.includes("ownerId") ? "store_exists" : "slug_taken";
  }
}

export async function updateStoreRecord(
  ownerId: string,
  changes: StoreChanges,
): Promise<Store | "slug_taken" | null> {
  await connectToDatabase();
  await StoreModel.init();

  try {
    const updated = (await StoreModel.findOneAndUpdate(
      { ownerId },
      { $set: toUpdate(changes) },
      { returnDocument: "after" },
    ).lean()) as unknown as LeanStore | null;

    return updated ? toStore(updated) : null;
  } catch (error) {
    if (duplicateKeyFields(error)) {
      return "slug_taken";
    }

    throw error;
  }
}

export async function incrementOrderCount(storeId: string, usedBefore: number): Promise<number> {
  await connectToDatabase();
  await StoreModel.updateOne({ _id: storeId, orderCount: { $lt: usedBefore } }, { $set: { orderCount: usedBefore } });

  const updated = await StoreModel.findOneAndUpdate(
    { _id: storeId },
    { $inc: { orderCount: 1 } },
    { returnDocument: "after" },
  ).lean();

  if (!updated) {
    throw new Error("Cannot number an order: the store does not exist.");
  }

  return updated.orderCount;
}

export async function findPublishedStoreAddresses(limit: number): Promise<{ slug: string; ownerId: string }[]> {
  await connectToDatabase();
  const documents = await StoreModel.find(stateFilters.open, { slug: 1, ownerId: 1 }).limit(limit).lean();

  return documents.map(({ slug, ownerId }) => ({ slug, ownerId }));
}

// Only the choices are read: nothing that could name a store or its owner.
export async function findOtherDesignChoices(storeId: string, limit: number): Promise<DesignChoices[]> {
  await connectToDatabase();
  const fields = [...designChoiceNames.map((name) => `design.${name}`), "design.palette.accent"];
  const documents = await StoreModel.find(
    { _id: { $ne: storeId }, published: true, design: { $ne: null } },
    { _id: 0, ...Object.fromEntries(fields.map((field) => [field, 1])) },
  )
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean();

  return documents.flatMap(({ design }) => {
    if (!design?.palette) {
      return [];
    }

    const choices = Object.fromEntries(designChoiceNames.map((name) => [name, design[name]]));

    return [{ ...choices, accent: design.palette.accent } as DesignChoices];
  });
}

export type StoreFilter = { search?: string; state?: StoreState; createdSince?: Date };

function toStoreFilter({ search, state, createdSince }: StoreFilter): Record<string, unknown> {
  const pattern = search && { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };

  return {
    ...(state && stateFilters[state]),
    ...(pattern && { $or: [{ name: pattern }, { slug: pattern }] }),
    ...(createdSince && { createdAt: { $gte: createdSince } }),
  };
}

export async function findStorePage(filter: StoreFilter, skip: number, limit: number): Promise<Store[]> {
  await connectToDatabase();
  const documents = (await StoreModel.find(toStoreFilter(filter))
    .sort({ createdAt: -1, _id: -1 })
    .skip(skip)
    .limit(limit)
    .lean()) as unknown as LeanStore[];

  return documents.map(toStore);
}

export async function countStoreRecords(filter: StoreFilter): Promise<number> {
  await connectToDatabase();
  return StoreModel.countDocuments(toStoreFilter(filter));
}

// Every owner when no ids are given.
export async function findStoreNames(ownerIds?: string[]): Promise<Map<string, { id: string; name: string }>> {
  await connectToDatabase();
  const filter = ownerIds ? { ownerId: { $in: ownerIds } } : {};
  const documents = await StoreModel.find(filter, { ownerId: 1, name: 1 }).lean();

  return new Map(documents.map((store) => [store.ownerId, { id: store._id.toString(), name: store.name }]));
}

// Returns the store only when something changed, so repeating the action tells the seller nothing twice.
export async function updateClosedReason(storeId: string, reason: string | null): Promise<Store | null> {
  if (!isValidObjectId(storeId)) {
    return null;
  }

  await connectToDatabase();
  const updated = (await StoreModel.findOneAndUpdate(
    { _id: storeId, closedReason: reason ? null : { $ne: null } },
    { $set: { closedReason: reason } },
    { returnDocument: "after" },
  ).lean()) as unknown as LeanStore | null;

  return updated ? toStore(updated) : null;
}
