import { z } from "zod";
import { governorates } from "../stores/shipping";
import { MAX_MONEY, type StoreCurrency } from "../stores/types";
import { MAX_LINE_QUANTITY, MAX_ORDER_LINES } from "./limits";

export const orderStatuses = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];

export const ORDERS_PER_VISITOR_HOUR = 5;
export const ORDER_LIST_LIMIT = 200;

// The moves an owner can make from each status.
export const nextStatuses: Record<OrderStatus, readonly OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

export const placeOrderSchema = z
  .object({
    requestId: z.string().uuid(),
    customer: z
      .object({
        name: z.string().trim().min(2).max(80),
        phone: z.string().trim().min(7).max(20),
        // Asked only when the price depends on it.
        governorate: z.enum(governorates).nullable().default(null),
        city: z.string().trim().min(2).max(80),
        address: z.string().trim().min(5).max(300),
        note: z.string().trim().max(500).default(""),
      })
      .strict(),
    items: z
      .array(
        z
          .object({
            productId: z.string().min(1).max(40),
            size: z.string().trim().max(20).nullable().default(null),
            quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
          })
          .strict(),
      )
      .min(1)
      .max(MAX_ORDER_LINES),
    // What the customer saw. The server never charges it, it only compares.
    expectedTotal: z.number().int().min(0).max(MAX_MONEY * MAX_ORDER_LINES * MAX_LINE_QUANTITY),
    // Honeypot: people never fill it.
    website: z.string().max(200).default(""),
  })
  .strict();

// The form of a landing page: one product, which the server knows.
export const placePageOrderSchema = placeOrderSchema.omit({ items: true }).extend({
  size: z.string().trim().max(20).nullable().default(null),
  quantity: z.number().int().min(1).max(MAX_LINE_QUANTITY),
});

export const updateOrderSchema = z.object({ status: z.enum(orderStatuses) }).strict();

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;

export type OrderItem = {
  productId: string;
  name: string;
  photo: string;
  size: string | null;
  unitPrice: number;
  quantity: number;
};

export type Order = {
  id: string;
  number: number;
  status: OrderStatus;
  customer: PlaceOrderInput["customer"];
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  currency: StoreCurrency;
  // The landing page it came from. Left out for a store order.
  pageId?: string;
  pageName?: string;
  createdAt: string;
};

// What an owner looks for: a status, and a number, a name or a phone.
export type OrderSearch = { status?: OrderStatus; text?: string };

export type SalesSummary = {
  statusCounts: Record<OrderStatus, number>;
  // Money in one currency only; statusCounts holds every order.
  // Every order that was not cancelled, and the part of it that was delivered. Both hold the delivery fee.
  ordered: number;
  delivered: number;
  // Without cancelled orders; the money is without the delivery fee.
  bestProducts: { productId: string; name: string; quantity: number; total: number }[];
};

export type PlacePageOrderInput = z.input<typeof placePageOrderSchema>;

export type PlacedOrder = Pick<Order, "number" | "total" | "currency">;
