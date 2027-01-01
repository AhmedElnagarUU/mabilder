import { z } from "zod";
import { storeEndingSchema, type StoreEnding } from "../stores/ending";
import { storeLogoSchema, type StoreLogo } from "../stores/logo";
import { storeDesignSchema, type StoreDesign } from "../stores/design";
import { updateStoreSchema, type StoreStyle } from "../stores/types";

// Everything a draft changes on the store. style and accent are set only in a saved ready-style look.
export type DraftContent = {
  design: StoreDesign | null;
  headline: string;
  tagline: string;
  coverUrl: string | null;
  style: StoreStyle | null;
  accent: string | null;
};

export type NewDraft = DraftContent & {
  storeId: string;
  idea: string;
  warnings: Issue[];
  // Set when the draft keeps a look the store had: the name of the design that replaced it.
  beforeName: string;
};

export type Draft = NewDraft & {
  id: string;
  token: string;
  // True for a look the store had before: it is never checked.
  saved: boolean;
  // Set on the one draft the Customize page works on: a key of the look it was started from.
  customizedFrom: string | null;
  // Used only with customizedFrom: other designs never touch the logo or the end of the page.
  logo: StoreLogo | null;
  ending: StoreEnding;
  createdAt: string;
  expiresAt: string;
};

export type Issue = { code: string; path: string; message: string };

// What the seller sets on the Customize page.
export type OwnContent = Pick<DraftContent, "headline" | "tagline" | "coverUrl"> & {
  design: StoreDesign;
  logo: StoreLogo | null;
  ending: StoreEnding;
};

export const saveOwnSchema = z
  .object({
    design: storeDesignSchema,
    headline: updateStoreSchema.shape.headline.unwrap(),
    tagline: updateStoreSchema.shape.tagline.unwrap(),
    coverUrl: updateStoreSchema.shape.coverUrl.unwrap(),
    logo: storeLogoSchema.nullable(),
    ending: storeEndingSchema,
  })
  .strict();

export type DraftSummary = {
  id: string;
  name: string;
  // Set for an earlier ready look, which has no name of its own.
  style: StoreStyle | null;
  beforeName: string;
  idea: string;
  previewPath: string;
  warnings: Issue[];
  inUse: boolean;
  createdAt: string;
};

export const saveDraftSchema = z
  .object({
    guideCode: z.string().trim().max(40),
    idea: z.string().trim().min(10).max(300),
    design: storeDesignSchema,
    headline: updateStoreSchema.shape.headline,
    tagline: updateStoreSchema.shape.tagline,
    coverUrl: updateStoreSchema.shape.coverUrl,
  })
  .strict();
