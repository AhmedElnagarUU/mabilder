import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { storeCurrencies } from "../stores/types";
import { orderStatuses } from "./types";

const customerSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    city: { type: String, required: true },
    address: { type: String, required: true },
    note: { type: String, default: "" },
  },
  { _id: false },
);

const itemSchema = new Schema(
  {
    productId: { type: String, required: true },
    name: { type: String, required: true },
    photo: { type: String, required: true },
    size: { type: String, default: null },
    unitPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new Schema(
  {
    storeId: { type: String, required: true },
    number: { type: Number, required: true },
    status: { type: String, enum: orderStatuses, default: "new" },
    customer: { type: customerSchema, required: true },
    items: { type: [itemSchema], required: true },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
    currency: { type: String, enum: storeCurrencies, required: true },
    requestId: { type: String, required: true },
    visitorHash: { type: String, required: true },
  },
  { collection: "orders", timestamps: true },
);

orderSchema.index({ storeId: 1, number: 1 }, { unique: true });
orderSchema.index({ storeId: 1, requestId: 1 }, { unique: true });
orderSchema.index({ storeId: 1, createdAt: -1 });
// Counting the new orders, on every dashboard page.
orderSchema.index({ storeId: 1, status: 1 });
orderSchema.index({ storeId: 1, visitorHash: 1, createdAt: -1 });

export type OrderDocument = InferSchemaType<typeof orderSchema>;

export const OrderModel =
  (models.Order as Model<OrderDocument> | undefined) ?? model<OrderDocument>("Order", orderSchema);
