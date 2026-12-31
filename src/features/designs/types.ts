import type { StoreDesign } from "../stores/design";

export type DraftContent = {
  design: StoreDesign | null;
  headline: string;
  tagline: string;
  coverUrl: string | null;
};

export type NewDraft = DraftContent & { storeId: string; idea: string; warnings: unknown[] };

export type Draft = NewDraft & { id: string; token: string; createdAt: string; expiresAt: string };
