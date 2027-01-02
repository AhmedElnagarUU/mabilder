import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";
import { CategoryModel, type CategoryDocument } from "./model";
import type { Category, CategoryChanges } from "./types";
import type { NewCategory } from "./unsaved";

type LeanCategory = CategoryDocument & { _id: { toString(): string } };

function toCategory(document: LeanCategory): Category {
  return {
    id: document._id.toString(),
    name: document.name,
    slug: document.slug,
    photoUrl: document.photoUrl ?? null,
    description: document.description ?? "",
    hidden: document.hidden ?? false,
    seoTitle: document.seoTitle ?? "",
    seoDescription: document.seoDescription ?? "",
  };
}

function isTaken(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: number }).code === 11000;
}

export async function findCategories(storeId: string): Promise<Category[]> {
  await connectToDatabase();
  const documents = (await CategoryModel.find({ storeId }).sort({ position: 1, _id: 1 }).lean()) as unknown as LeanCategory[];

  return documents.map(toCategory);
}

export async function findCategory(storeId: string, id: string): Promise<Category | null> {
  if (!isValidObjectId(id)) {
    return null;
  }

  await connectToDatabase();
  const document = (await CategoryModel.findOne({ _id: id, storeId }).lean()) as unknown as LeanCategory | null;

  return document && toCategory(document);
}

// After the last one. null: the name or the address is taken.
export async function insertCategory(storeId: string, category: NewCategory): Promise<Category | null> {
  await connectToDatabase();
  const last = await CategoryModel.findOne({ storeId }).sort({ position: -1 }).lean();

  try {
    const created = await CategoryModel.create({ ...category, storeId, position: (last?.position ?? -1) + 1 });
    return toCategory(created.toObject() as unknown as LeanCategory);
  } catch (error) {
    if (isTaken(error)) {
      return null;
    }

    throw error;
  }
}

export async function updateCategoryRecord(storeId: string, id: string, changes: CategoryChanges): Promise<Category | "taken" | null> {
  try {
    const updated = (await CategoryModel.findOneAndUpdate({ _id: id, storeId }, { $set: changes }, {
      returnDocument: "after",
    }).lean()) as unknown as LeanCategory | null;

    return updated && toCategory(updated);
  } catch (error) {
    if (isTaken(error)) {
      return "taken";
    }

    throw error;
  }
}

export async function saveCategoryOrder(storeId: string, ids: string[]): Promise<void> {
  await connectToDatabase();
  await CategoryModel.bulkWrite(ids.map((id, position) => ({ updateOne: { filter: { _id: id, storeId }, update: { $set: { position } } } })));
}

export async function deleteCategoryRecord(storeId: string, id: string): Promise<void> {
  await connectToDatabase();
  await CategoryModel.deleteOne({ _id: id, storeId });
}
