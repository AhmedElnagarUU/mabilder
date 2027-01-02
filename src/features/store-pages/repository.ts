import { connectToDatabase } from "../../shared/db/mongoose";
import { StorePageModel, type StorePageDocument } from "./model";
import type { StorePage } from "./types";

function toPage(document: StorePageDocument): StorePage {
  return {
    slug: document.slug,
    title: document.title,
    photoUrl: document.photoUrl ?? null,
    text: document.text,
    returns: document.returns,
    button: { label: document.button?.label ?? "", opens: document.button?.opens ?? "" },
    questions: document.questions.map(({ question, answer }) => ({ question: question ?? "", answer: answer ?? "" })),
    table: (document.table as unknown as string[][]).map((row) => [...row]),
    shown: document.shown,
    inMenu: document.inMenu,
    inFooter: document.inFooter,
    seoTitle: document.seoTitle,
    seoDescription: document.seoDescription,
  };
}

// Oldest first.
export async function findPages(storeId: string): Promise<StorePage[]> {
  await connectToDatabase();
  const documents = (await StorePageModel.find({ storeId }).sort({ _id: 1 }).lean()) as unknown as StorePageDocument[];

  return documents.map(toPage);
}

export async function findPage(storeId: string, slug: string): Promise<StorePage | null> {
  await connectToDatabase();
  const document = (await StorePageModel.findOne({ storeId, slug }).lean()) as unknown as StorePageDocument | null;

  return document && toPage(document);
}

export async function savePage(storeId: string, { slug, ...content }: StorePage): Promise<void> {
  await connectToDatabase();
  await StorePageModel.updateOne({ storeId, slug }, { $set: content }, { upsert: true });
}

export async function deletePageRecord(storeId: string, slug: string): Promise<boolean> {
  await connectToDatabase();
  return (await StorePageModel.deleteOne({ storeId, slug })).deletedCount > 0;
}
