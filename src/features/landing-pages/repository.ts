import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";
import { duplicateKeyFields } from "../stores/repository";
import { LandingPageModel } from "./model";
import { MAX_PAGES, type LandingPage, type PageProduct } from "./types";

// Everything that undo brings back. The stock is not part of it.
export type PageContent = Pick<
  LandingPage,
  | "slug" | "name" | "template" | "theme" | "accent" | "locale" | "productId" | "currency" | "whatsapp" | "deliveryFee"
  | "showWhatsapp" | "sections" | "pixels"
> & { product: Omit<PageProduct, "stock"> };

export type SavedPage = PageContent &
  Pick<LandingPage, "id" | "published" | "version" | "createdAt" | "updatedAt"> & {
    ownerId: string;
    previewKey: string;
    stock: number;
    previous: PageContent | null;
  };

export type NewPage = PageContent & Pick<SavedPage, "ownerId" | "previewKey" | "stock">;

export type PageChanges = {
  content: PageContent;
  published: boolean;
  previous: PageContent | null;
  // change: what the seller added or removed, so items sold meanwhile are not put back.
  stock?: { set: number } | { change: number };
};

type LeanPage = Omit<SavedPage, "id" | "createdAt" | "updatedAt"> & {
  _id: { toString(): string };
  createdAt: Date;
  updatedAt: Date;
};

export function toContent(page: PageContent): PageContent {
  return {
    slug: page.slug,
    name: page.name,
    template: page.template,
    theme: page.theme,
    accent: page.accent,
    locale: page.locale,
    productId: page.productId,
    product: {
      name: page.product.name,
      description: page.product.description,
      price: page.product.price,
      oldPrice: page.product.oldPrice,
      sizes: page.product.sizes,
      photos: page.product.photos,
    },
    currency: page.currency,
    whatsapp: page.whatsapp,
    deliveryFee: page.deliveryFee,
    showWhatsapp: page.showWhatsapp,
    sections: page.sections,
    pixels: page.pixels,
  };
}

function toPage(document: LeanPage): SavedPage {
  return {
    ...toContent(document),
    id: document._id.toString(),
    ownerId: document.ownerId,
    previewKey: document.previewKey,
    published: document.published,
    stock: document.stock,
    previous: document.previous ? toContent(document.previous) : null,
    version: document.version,
    createdAt: document.createdAt.toISOString(),
    updatedAt: document.updatedAt.toISOString(),
  };
}

async function findPage(filter: Record<string, unknown>): Promise<SavedPage | null> {
  await connectToDatabase();
  const document = (await LandingPageModel.findOne(filter).lean()) as unknown as LeanPage | null;

  return document ? toPage(document) : null;
}

export async function findOwnerPage(ownerId: string, pageId: string): Promise<SavedPage | null> {
  return isValidObjectId(pageId) ? findPage({ _id: pageId, ownerId }) : null;
}

export function findPublishedPage(slug: string): Promise<SavedPage | null> {
  return findPage({ slug, published: true });
}

export function findPageByPreviewKey(previewKey: string): Promise<SavedPage | null> {
  return findPage({ previewKey });
}

export async function findOwnerPages(ownerId: string): Promise<SavedPage[]> {
  await connectToDatabase();
  const documents = (await LandingPageModel.find({ ownerId })
    .sort({ createdAt: -1, _id: -1 })
    .lean()) as unknown as LeanPage[];

  return documents.map(toPage);
}

async function findFreePlace(ownerId: string): Promise<number | null> {
  const taken: number[] = await LandingPageModel.distinct("place", { ownerId });
  const places = Array.from({ length: MAX_PAGES }, (_, index) => index + 1);

  return places.find((place) => !taken.includes(place)) ?? null;
}

// The first free place is taken. When a parallel request took it first, the next one is tried.
export async function insertPage(page: NewPage): Promise<SavedPage | "page_limit" | "slug_taken"> {
  await connectToDatabase();
  // The unique indexes hold the limit, so they must exist before the first insert.
  await LandingPageModel.init();

  for (;;) {
    const place = await findFreePlace(page.ownerId);

    if (place === null) {
      return "page_limit";
    }

    try {
      const created = await LandingPageModel.create({ ...page, place });
      return toPage(created.toObject() as unknown as LeanPage);
    } catch (error) {
      const fields = duplicateKeyFields(error);

      if (fields?.includes("slug")) {
        return "slug_taken";
      }

      if (!fields?.includes("place")) {
        throw error;
      }
    }
  }
}

// Saves only on the version that was read; null means somebody else saved first, or the page is gone.
export async function updatePageRecord(page: SavedPage, changes: PageChanges): Promise<SavedPage | "slug_taken" | null> {
  await connectToDatabase();
  await LandingPageModel.init();

  const { content, published, previous, stock } = changes;
  const filter = { _id: page.id, ownerId: page.ownerId, version: page.version };
  const fields = { ...content, published, previous };
  const save = async (where: Record<string, unknown>, set: Record<string, unknown>, stockChange = 0) => {
    const updated = (await LandingPageModel.findOneAndUpdate(
      { ...filter, ...where },
      { $set: set, $inc: { version: 1, ...(stockChange !== 0 && { stock: stockChange }) } },
      { returnDocument: "after" },
    ).lean()) as unknown as LeanPage | null;

    return updated ? toPage(updated) : null;
  };

  try {
    if (!stock || "set" in stock) {
      return await save({}, { ...fields, ...(stock && { stock: stock.set }) });
    }

    const changed = await save({ stock: { $gte: Math.max(0, -stock.change) } }, fields, stock.change);
    // More was sold than the seller wanted to remove, so nothing is left.
    return changed ?? (await save({}, { ...fields, stock: 0 }));
  } catch (error) {
    if (duplicateKeyFields(error)) {
      return "slug_taken";
    }

    throw error;
  }
}

export async function deletePageRecord(ownerId: string, pageId: string): Promise<boolean> {
  if (!isValidObjectId(pageId)) {
    return false;
  }

  await connectToDatabase();
  return (await LandingPageModel.findOneAndDelete({ _id: pageId, ownerId })) !== null;
}

// One conditional update, so stock can never go below 0.
export async function decrementPageStock(pageId: string, quantity: number): Promise<{ remaining: number } | null> {
  await connectToDatabase();
  const updated = await LandingPageModel.findOneAndUpdate(
    { _id: pageId, published: true, productId: null, stock: { $gte: quantity } },
    { $inc: { stock: -quantity } },
    { returnDocument: "after" },
  ).lean();

  return updated ? { remaining: updated.stock } : null;
}

export async function incrementPageStock(pageId: string, quantity: number): Promise<void> {
  await connectToDatabase();
  await LandingPageModel.updateOne({ _id: pageId }, { $inc: { stock: quantity } });
}
