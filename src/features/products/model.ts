import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { MAX_PRODUCT_PHOTOS } from "./types";

const productSchema = new Schema(
  {
    storeId: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 1 },
    oldPrice: { type: Number, default: null },
    stock: { type: Number, required: true, min: 0 },
    sizes: { type: [String], default: [] },
    category: { type: String, default: "" },
    photos: {
      type: [String],
      required: true,
      validate: (photos: string[]) => photos.length >= 1 && photos.length <= MAX_PRODUCT_PHOTOS,
    },
    active: { type: Boolean, default: true },
    seoTitle: { type: String, default: "" },
    seoDescription: { type: String, default: "" },
  },
  { collection: "products", timestamps: true },
);

productSchema.index({ storeId: 1, createdAt: -1 });

export type ProductDocument = InferSchemaType<typeof productSchema>;

export const ProductModel =
  (models.Product as Model<ProductDocument> | undefined) ??
  model<ProductDocument>("Product", productSchema);
