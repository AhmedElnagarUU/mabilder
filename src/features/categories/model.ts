import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const categorySchema = new Schema(
  {
    storeId: { type: String, required: true },
    name: { type: String, required: true },
    slug: { type: String, required: true },
    photoUrl: { type: String, default: null },
    description: { type: String, default: "" },
    hidden: { type: Boolean, default: false },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
    position: { type: Number, required: true },
  },
  { collection: "categories", timestamps: true },
);

categorySchema.index({ storeId: 1, name: 1 }, { unique: true });
categorySchema.index({ storeId: 1, slug: 1 }, { unique: true });

export type CategoryDocument = InferSchemaType<typeof categorySchema>;

export const CategoryModel =
  (models.Category as Model<CategoryDocument> | undefined) ?? model<CategoryDocument>("Category", categorySchema);
