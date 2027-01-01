import { randomBytes } from "node:crypto";
import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";
import { toEnding, type StoreEnding } from "../stores/ending";
import { toLogo, type StoreLogo } from "../stores/logo";
import { toDesign } from "../stores/repository";
import { DraftModel, type DraftDocument } from "./model";
import type { Draft, Issue, NewDraft } from "./types";

const DRAFT_DAYS = 30;

type LeanDraft = DraftDocument & { _id: { toString(): string }; createdAt: Date };

function toDraft(document: LeanDraft): Draft {
  return {
    id: document._id.toString(),
    storeId: document.storeId,
    token: document.token,
    idea: document.idea ?? "",
    design: toDesign(document.design),
    headline: document.headline ?? "",
    tagline: document.tagline ?? "",
    coverUrl: document.coverUrl ?? null,
    style: document.style ?? null,
    accent: document.accent ?? null,
    beforeName: document.beforeName ?? "",
    saved: Boolean(document.lookKey),
    customizedFrom: document.customizedFrom ?? null,
    logo: toLogo(document.logo),
    ending: toEnding(document.ending),
    warnings: [...(document.warnings ?? [])] as Issue[],
    createdAt: document.createdAt.toISOString(),
    expiresAt: document.expiresAt.toISOString(),
  };
}

function newToken(): string {
  return randomBytes(32).toString("base64url");
}

function expiry(): Date {
  return new Date(Date.now() + DRAFT_DAYS * 24 * 60 * 60 * 1000);
}

// Not expired yet: the database removes expired drafts only every minute or so.
function live(filter: Record<string, unknown>) {
  return { ...filter, expiresAt: { $gt: new Date() } };
}

async function findOne(filter: Record<string, unknown>): Promise<Draft | null> {
  await connectToDatabase();
  const document = (await DraftModel.findOne(live(filter)).lean()) as unknown as LeanDraft | null;

  return document ? toDraft(document) : null;
}

export async function insertDraft(input: NewDraft): Promise<Draft> {
  await connectToDatabase();
  const created = await DraftModel.create({ ...input, token: newToken(), expiresAt: expiry() });

  return toDraft(created.toObject() as unknown as LeanDraft);
}

// Keeps one draft for the filter, however often and however fast it is asked for.
async function upsertDraft(filter: Record<string, unknown>, content: Record<string, unknown>): Promise<Draft> {
  await connectToDatabase();
  // The unique index is what stops two copies.
  await DraftModel.init();

  const update = {
    $set: { ...content, createdAt: new Date(), expiresAt: expiry() },
    $setOnInsert: { token: newToken() },
  };
  const options = { upsert: true, returnDocument: "after", timestamps: false } as const;
  const save = () => DraftModel.findOneAndUpdate(filter, update, options).lean();
  // A parallel insert of the same draft wins the index; the second try updates it.
  const document = await save().catch((error: { code?: number }) => {
    if (error.code !== 11000) {
      throw error;
    }

    return save();
  });

  return toDraft(document as unknown as LeanDraft);
}

// Keeps an earlier look once.
export function keepLook(input: NewDraft, lookKey: string): Promise<Draft> {
  return upsertDraft({ storeId: input.storeId, lookKey }, { ...input, lookKey });
}

const customizing = { customizedFrom: { $type: "string" } };

export function saveCustomizing(input: NewDraft & { logo: StoreLogo | null; ending: StoreEnding }, customizedFrom: string): Promise<Draft> {
  return upsertDraft({ storeId: input.storeId, ...customizing }, { ...input, customizedFrom });
}

export function findCustomizing(storeId: string): Promise<Draft | null> {
  return findOne({ storeId, ...customizing });
}

export function findDraftByToken(token: string): Promise<Draft | null> {
  return findOne({ token });
}

export async function findDraft(storeId: string, draftId: string): Promise<Draft | null> {
  return isValidObjectId(draftId) ? findOne({ _id: draftId, storeId }) : null;
}

export async function findDrafts(storeId: string): Promise<Draft[]> {
  await connectToDatabase();
  const documents = (await DraftModel.find(live({ storeId, customizedFrom: null }))
    .sort({ createdAt: -1, _id: -1 })
    .lean()) as unknown as LeanDraft[];

  return documents.map(toDraft);
}

export async function deleteDraftRecord(storeId: string, draftId: string): Promise<boolean> {
  if (!isValidObjectId(draftId)) {
    return false;
  }

  await connectToDatabase();
  return (await DraftModel.findOneAndDelete({ _id: draftId, storeId })) !== null;
}

// Keeps the named drafts and the newest of the others, up to `total` in all.
export async function pruneDrafts(storeId: string, keep: string[], total: number): Promise<void> {
  await connectToDatabase();
  const extra = await DraftModel.find({ storeId, customizedFrom: null, _id: { $nin: keep } }, { _id: 1 })
    .sort({ createdAt: -1, _id: -1 })
    .skip(total - keep.length)
    .lean();

  if (extra.length > 0) {
    await DraftModel.deleteMany({ storeId, _id: { $in: extra.map((draft) => draft._id) } });
  }
}
