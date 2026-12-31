import { connectToDatabase } from "../../shared/db/mongoose";
import { StoreModel, type StoreDocument } from "./model";
import type { CreateStoreInput, Store, UpdateStoreInput } from "./types";

type LeanStore = StoreDocument & { _id: { toString(): string }; createdAt: Date };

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
    published: document.published,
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
  changes: UpdateStoreInput,
): Promise<Store | "slug_taken" | null> {
  await connectToDatabase();
  await StoreModel.init();

  try {
    const updated = (await StoreModel.findOneAndUpdate(
      { ownerId },
      { $set: changes },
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

export async function incrementOrderCount(storeId: string): Promise<number> {
  await connectToDatabase();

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
