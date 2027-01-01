import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { storeCurrencies, storeLocales } from "../stores/types";
import { MAX_PAGES, pageSectionSchema, pageTemplates, pageThemes } from "./types";

const sectionTypes = pageSectionSchema.options.map((option) => option.shape.type.value);

// Everything that undo brings back.
const contentFields = {
  slug: { type: String, required: true },
  name: { type: String, required: true },
  template: { type: String, enum: pageTemplates, required: true },
  theme: { type: String, enum: pageThemes, required: true },
  accent: { type: String, default: null },
  locale: { type: String, enum: storeLocales, required: true },
  // Linked to this product of the owner's store. null: the page sells its own product below.
  productId: { type: String, default: null },
  product: {
    name: { type: String, default: "" },
    description: { type: String, default: "" },
    price: { type: Number, min: 0, default: 0 },
    oldPrice: { type: Number, default: null },
    sizes: { type: [String], default: [] },
    photos: { type: [String], default: [] },
  },
  currency: { type: String, enum: storeCurrencies, required: true },
  whatsapp: { type: String, default: null },
  deliveryFee: { type: Number, min: 0, default: 0 },
  showWhatsapp: { type: Boolean, default: true },
  // Each kind of part has its own fields, checked by zod before the save.
  sections: {
    type: [Schema.Types.Mixed],
    validate: (sections: { type?: string }[]) =>
      sections.every((section) => sectionTypes.some((type) => type === section.type)),
  },
  pixels: {
    meta: { type: String, default: null },
    tiktok: { type: String, default: null },
    snapchat: { type: String, default: null },
    ga4: { type: String, default: null },
    clarity: { type: String, default: null },
  },
} as const;

const landingPageSchema = new Schema(
  {
    ...contentFields,
    ownerId: { type: String, required: true },
    // 1 to MAX_PAGES. Unique for each owner, so requests at the same moment cannot pass the limit.
    place: { type: Number, required: true, min: 1, max: MAX_PAGES },
    previewKey: { type: String, required: true, unique: true },
    published: { type: Boolean, default: false },
    // The stock of the page's own product. Apart from the content, so that undo never puts sold items back.
    stock: { type: Number, min: 0, default: 0 },
    previous: { type: new Schema(contentFields, { _id: false }), default: null },
    version: { type: Number, default: 1 },
  },
  { collection: "landing_pages", timestamps: true },
);

landingPageSchema.index({ ownerId: 1, place: 1 }, { unique: true });
landingPageSchema.index({ slug: 1 }, { unique: true });

export type LandingPageDocument = InferSchemaType<typeof landingPageSchema>;

export const LandingPageModel =
  (models.LandingPage as Model<LandingPageDocument> | undefined) ??
  model<LandingPageDocument>("LandingPage", landingPageSchema);
