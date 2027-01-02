import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";
import { ProductModel, type ProductDocument } from "./model";
import type { Product, ProductInput } from "./types";

// A field that is left out keeps its saved value.
export type ProductUpdate = Omit<ProductInput, "seoTitle" | "seoDescription"> &
  Partial<Pick<ProductInput, "seoTitle" | "seoDescription">>;

export type ProductCounts = { total: number; soldOut: number };

type LeanProduct = ProductDocument & { _id: { toString(): string }; createdAt: Date };

function toProduct(document: LeanProduct): Product {
  return {
    id: document._id.toString(),
    name: document.name,
    description: document.description ?? "",
    price: document.price,
    oldPrice: document.oldPrice ?? null,
    stock: document.stock,
    sizes: [...document.sizes],
    category: document.category ?? "",
    photos: [...document.photos],
    active: document.active,
    seoTitle: document.seoTitle ?? "",
    seoDescription: document.seoDescription ?? "",
    createdAt: document.createdAt.toISOString(),
  };
}

export async function findProducts(
  storeId: string,
  filter: Record<string, unknown> = {},
): Promise<Product[]> {
  await connectToDatabase();

  const documents = (await ProductModel.find({ ...filter, storeId })
    .sort({ createdAt: -1, _id: -1 })
    .lean()) as unknown as LeanProduct[];

  return documents.map(toProduct);
}

export async function findActiveProductsById(storeId: string, ids: string[]): Promise<Product[]> {
  const validIds = ids.filter((id) => isValidObjectId(id));
  return findProducts(storeId, { _id: { $in: validIds }, active: true });
}

export async function findProduct(storeId: string, productId: string): Promise<Product | null> {
  if (!isValidObjectId(productId)) {
    return null;
  }

  const [product] = await findProducts(storeId, { _id: productId });
  return product ?? null;
}

export async function existsActiveProduct(storeId: string): Promise<boolean> {
  await connectToDatabase();
  return (await ProductModel.exists({ storeId, active: true })) !== null;
}

export async function insertProduct(storeId: string, input: ProductInput): Promise<Product> {
  await connectToDatabase();
  const created = await ProductModel.create({ ...input, storeId });

  return toProduct(created.toObject() as unknown as LeanProduct);
}

async function updateWhere(
  filter: Record<string, unknown>,
  update: Record<string, unknown>,
): Promise<Product | null> {
  const updated = (await ProductModel.findOneAndUpdate(filter, update, {
    returnDocument: "after",
  }).lean()) as unknown as LeanProduct | null;

  return updated ? toProduct(updated) : null;
}

// Without stockBefore the stock is set as given; with it, only the owner's change is applied.
export async function updateProductRecord(
  storeId: string,
  productId: string,
  input: ProductUpdate,
  stockBefore?: number,
): Promise<Product | null> {
  if (!isValidObjectId(productId)) {
    return null;
  }

  await connectToDatabase();
  const filter = { _id: productId, storeId };

  if (stockBefore === undefined) {
    return updateWhere(filter, { $set: input });
  }

  const { stock, ...fields } = input;
  const change = stock - stockBefore;
  const changed = await updateWhere(
    { ...filter, stock: { $gte: Math.max(0, -change) } },
    { $set: fields, $inc: { stock: change } },
  );

  // More was sold than the owner wanted to remove, so nothing is left.
  return changed ?? updateWhere(filter, { $set: { ...fields, stock: 0 } });
}

export async function replaceCategory(storeId: string, from: string, to: string): Promise<void> {
  await connectToDatabase();
  await ProductModel.updateMany({ storeId, category: from }, { $set: { category: to } });
}

// Exactly these products have the category afterwards.
export async function replaceCategoryProducts(storeId: string, category: string, ids: string[]): Promise<void> {
  const chosen = ids.filter((id) => isValidObjectId(id));

  await connectToDatabase();
  await ProductModel.updateMany({ storeId, category, _id: { $nin: chosen } }, { $set: { category: "" } });
  await ProductModel.updateMany({ storeId, _id: { $in: chosen } }, { $set: { category } });
}

export async function deleteProductRecord(storeId: string, productId: string): Promise<boolean> {
  if (!isValidObjectId(productId)) {
    return false;
  }

  await connectToDatabase();
  return (await ProductModel.findOneAndDelete({ _id: productId, storeId })) !== null;
}

// One conditional update, so stock can never go below 0.
export async function decrementStock(
  storeId: string,
  productId: string,
  quantity: number,
): Promise<{ remaining: number } | null> {
  await connectToDatabase();

  const updated = await ProductModel.findOneAndUpdate(
    { _id: productId, storeId, active: true, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { returnDocument: "after" },
  ).lean();

  return updated ? { remaining: updated.stock } : null;
}

export async function incrementStock(
  storeId: string,
  productId: string,
  quantity: number,
): Promise<{ remaining: number } | null> {
  await connectToDatabase();

  const updated = await ProductModel.findOneAndUpdate(
    { _id: productId, storeId },
    { $inc: { stock: quantity } },
    { returnDocument: "after" },
  ).lean();

  return updated ? { remaining: updated.stock } : null;
}

export async function countProductsPerStore(storeIds: string[]): Promise<Map<string, ProductCounts>> {
  await connectToDatabase();
  const rows = await ProductModel.aggregate<{ _id: string } & ProductCounts>([
    { $match: { storeId: { $in: storeIds } } },
    { $group: { _id: "$storeId", total: { $sum: 1 }, soldOut: { $sum: { $cond: [{ $eq: ["$stock", 0] }, 1, 0] } } } },
  ]);

  return new Map(rows.map(({ _id, total, soldOut }) => [_id, { total, soldOut }]));
}

export async function countProductRecords(): Promise<number> {
  await connectToDatabase();
  return ProductModel.countDocuments();
}
