import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { storeCurrencies } from "../stores/types";
import { orderStatuses } from "./types";

const customerSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    governorate: { type: String, default: null },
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
    // The order book: a store's id, or "owner:<ownerId>" for the pages of a seller without a store.
    storeId: { type: String, required: true },
    number: { type: Number, required: true },
    status: { type: String, enum: orderStatuses, default: "new" },
    customer: { type: customerSchema, required: true },
    items: { type: [itemSchema], required: true },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, required: true },
    total: { type: Number, required: true },
    currency: { type: String, enum: storeCurrencies, required: true },
    // Only for an order from a landing page. The name is kept when the page is deleted.
    pageId: { type: String },
    pageName: { type: String },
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

// _id is the owner's id; count is the last order number used while the owner had no store.
const orderBookSchema = new Schema(
  {
    _id: { type: String, required: true },
    count: { type: Number, default: 0 },
  },
  { collection: "order_books", versionKey: false },
);

export type OrderBookDocument = InferSchemaType<typeof orderBookSchema>;

export const OrderBookModel =
  (models.OrderBook as Model<OrderBookDocument> | undefined) ?? model<OrderBookDocument>("OrderBook", orderBookSchema);
