import { randomBytes } from "node:crypto";
import { connectToDatabase } from "../../shared/db/mongoose";
import { toDesign } from "../stores/repository";
import { DraftModel, type DraftDocument } from "./model";
import type { Draft, NewDraft } from "./types";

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
    warnings: [...(document.warnings ?? [])],
    createdAt: document.createdAt.toISOString(),
    expiresAt: document.expiresAt.toISOString(),
  };
}

export async function insertDraft(input: NewDraft): Promise<Draft> {
  await connectToDatabase();

  const created = await DraftModel.create({
    ...input,
    token: randomBytes(32).toString("base64url"),
    expiresAt: new Date(Date.now() + DRAFT_DAYS * 24 * 60 * 60 * 1000),
  });

  return toDraft(created.toObject() as unknown as LeanDraft);
}

export async function findDraftByToken(token: string): Promise<Draft | null> {
  await connectToDatabase();
  const document = (await DraftModel.findOne({ token, expiresAt: { $gt: new Date() } }).lean()) as unknown as LeanDraft | null;

  return document ? toDraft(document) : null;
}
