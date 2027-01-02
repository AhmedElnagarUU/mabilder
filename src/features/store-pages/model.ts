import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const text = { type: String, default: "" } as const;

const storePageSchema = new Schema(
  {
    storeId: { type: String, required: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    photoUrl: { type: String, default: null },
    text,
    returns: text,
    button: { label: text, opens: text },
    questions: { type: [{ _id: false, question: String, answer: String }], default: [] },
    table: { type: [[String]], default: [] },
    shown: { type: Boolean, default: false },
    inMenu: { type: Boolean, default: true },
    inFooter: { type: Boolean, default: true },
    seoTitle: text,
    seoDescription: text,
  },
  { collection: "storePages", timestamps: true },
);

storePageSchema.index({ storeId: 1, slug: 1 }, { unique: true });

export type StorePageDocument = InferSchemaType<typeof storePageSchema>;

export const StorePageModel =
  (models.StorePage as Model<StorePageDocument> | undefined) ?? model<StorePageDocument>("StorePage", storePageSchema);
