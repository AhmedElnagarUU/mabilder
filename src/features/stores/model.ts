import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { storeCategories, storeCurrencies, storeLocales, storeStyles } from "./types";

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
    published: { type: Boolean, default: false },
    orderCount: { type: Number, default: 0 },
  },
  { collection: "stores", timestamps: true },
);

export type StoreDocument = InferSchemaType<typeof storeSchema>;

export const StoreModel =
  (models.Store as Model<StoreDocument> | undefined) ?? model<StoreDocument>("Store", storeSchema);
