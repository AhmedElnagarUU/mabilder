import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import {
  designCards, designCategories, designCorners, designFonts, designGrids, designHeaders, designHeroes, designPhotoFits,
  designPhotoRatios, designSectionSchema, designSpacings,
} from "./design";
import { logoSizes } from "./logo";
import { storeCategories } from "./niches";
import { storeCurrencies, storeLocales, storeStyles } from "./types";

const choice = (values: readonly string[]) => ({ type: String, enum: values, required: true }) as const;
const sectionTypes = designSectionSchema.options.map((option) => option.shape.type.value);

export const designDocumentSchema = new Schema(
  {
    name: { type: String, required: true },
    palette: {
      background: { type: String, required: true },
      ink: { type: String, required: true },
      accent: { type: String, required: true },
      soft: { type: String, required: true },
    },
    fonts: choice(designFonts),
    header: choice(designHeaders),
    hero: choice(designHeroes),
    categories: choice(designCategories),
    cards: choice(designCards),
    grid: choice(designGrids),
    corners: choice(designCorners),
    spacing: choice(designSpacings),
    photoRatio: choice(designPhotoRatios),
    photoFit: { type: String, enum: designPhotoFits, default: "fill" },
    button: { type: String },
    // Each kind of section has its own fields, checked by zod before the save.
    sections: {
      type: [Schema.Types.Mixed],
      validate: (sections: { type?: string }[]) =>
        sections.every((section) => sectionTypes.some((type) => type === section.type)),
    },
  },
  { _id: false },
);

export const logoDocumentSchema = new Schema(
  {
    url: { type: String, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
    size: choice(logoSizes),
    color: { type: String, default: null },
    plate: { type: Boolean, default: false },
  },
  { _id: false },
);

const storeSchema = new Schema(
  {
    ownerId: { type: String, required: true, unique: true },
    slug: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, enum: storeCategories, required: true },
    locale: { type: String, enum: storeLocales, required: true },
    currency: { type: String, enum: storeCurrencies, required: true },
    whatsapp: { type: String, required: true },
    style: { type: String, enum: storeStyles, required: true },
    accent: { type: String, default: null },
    headline: { type: String, default: "" },
    tagline: { type: String, default: "" },
    coverUrl: { type: String, default: null },
    deliveryFee: { type: Number, min: 0, default: 0 },
    // null: one price everywhere. Checked and read by stores/shipping.ts.
    shipping: { type: Schema.Types.Mixed, default: null },
    published: { type: Boolean, default: false },
    // Set only by the admin: why BOCHKE closed the store. null: not closed.
    closedReason: { type: String, default: null },
    showWhatsapp: { type: Boolean, default: true },
    orderCount: { type: Number, default: 0 },
    design: { type: designDocumentSchema, default: null },
    logo: { type: logoDocumentSchema, default: null },
    // null: the ready one. Checked and read by stores/ending.ts.
    ending: { type: Schema.Types.Mixed, default: null },
    seo: {
      title: { type: String, default: "" },
      description: { type: String, default: "" },
      shareImageUrl: { type: String, default: null },
      googleVerification: { type: String, default: null },
    },
    pixels: {
      meta: { type: String, default: null },
      tiktok: { type: String, default: null },
      snapchat: { type: String, default: null },
      ga4: { type: String, default: null },
      clarity: { type: String, default: null },
    },
  },
  { collection: "stores", timestamps: true },
);

export type StoreDocument = InferSchemaType<typeof storeSchema>;

export const StoreModel =
  (models.Store as Model<StoreDocument> | undefined) ?? model<StoreDocument>("Store", storeSchema);
