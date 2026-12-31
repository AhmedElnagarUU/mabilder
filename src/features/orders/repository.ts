import { isValidObjectId } from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";
import { OrderModel, type OrderDocument } from "./model";
import { ORDER_LIST_LIMIT, type Order, type OrderStatus } from "./types";

type LeanOrder = OrderDocument & { _id: { toString(): string }; createdAt: Date };

export type NewOrder = Omit<Order, "id" | "status" | "createdAt"> & {
  storeId: string;
  requestId: string;
  visitorHash: string;
};

function toOrder(document: LeanOrder): Order {
  return {
    id: document._id.toString(),
    number: document.number,
    status: document.status,
    customer: {
      name: document.customer.name,
      phone: document.customer.phone,
      city: document.customer.city,
      address: document.customer.address,
      note: document.customer.note ?? "",
    },
    items: document.items.map((item) => ({
      productId: item.productId,
      name: item.name,
      photo: item.photo,
      size: item.size ?? null,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    })),
    subtotal: document.subtotal,
    deliveryFee: document.deliveryFee,
    total: document.total,
    currency: document.currency,
    createdAt: document.createdAt.toISOString(),
  };
}

async function findOrder(filter: Record<string, unknown>): Promise<Order | null> {
  await connectToDatabase();
  const document = (await OrderModel.findOne(filter).lean()) as unknown as LeanOrder | null;

  return document ? toOrder(document) : null;
}

export function findOrderByRequest(storeId: string, requestId: string): Promise<Order | null> {
  return findOrder({ storeId, requestId });
}

export async function findOrderById(storeId: string, orderId: string): Promise<Order | null> {
  return isValidObjectId(orderId) ? findOrder({ _id: orderId, storeId }) : null;
}

export async function insertOrder(order: NewOrder): Promise<Order> {
  await connectToDatabase();
  // The unique requestId index is what stops a second order, so it must exist before inserting.
  await OrderModel.init();
  const created = await OrderModel.create(order);

  return toOrder(created.toObject() as unknown as LeanOrder);
}

export async function removeOrder(storeId: string, orderId: string): Promise<void> {
  await connectToDatabase();
  await OrderModel.deleteOne({ _id: orderId, storeId });
}

export async function findOrders(storeId: string): Promise<Order[]> {
  await connectToDatabase();

  const documents = (await OrderModel.find({ storeId })
    .sort({ createdAt: -1, number: -1 })
    .limit(ORDER_LIST_LIMIT)
    .lean()) as unknown as LeanOrder[];

  return documents.map(toOrder);
}

export async function countOrders(filter: Record<string, unknown>): Promise<number> {
  await connectToDatabase();
  return OrderModel.countDocuments(filter);
}

// Changes the status only while it is still one of `from`, so each move happens once.
export async function moveOrder(
  storeId: string,
  orderId: string,
  from: OrderStatus[],
  status: OrderStatus,
): Promise<Order | null> {
  if (!isValidObjectId(orderId)) {
    return null;
  }

  await connectToDatabase();

  const updated = (await OrderModel.findOneAndUpdate(
    { _id: orderId, storeId, status: { $in: from } },
    { $set: { status } },
    { returnDocument: "after" },
  ).lean()) as unknown as LeanOrder | null;

  return updated ? toOrder(updated) : null;
}

export async function countOrdersPerStore(storeIds: string[], since?: Date): Promise<Map<string, number>> {
  await connectToDatabase();
  const rows = await OrderModel.aggregate<{ _id: string; count: number }>([
    { $match: { storeId: { $in: storeIds }, ...(since && { createdAt: { $gte: since } }) } },
    { $group: { _id: "$storeId", count: { $sum: 1 } } },
  ]);

  return new Map(rows.map((row) => [row._id, row.count]));
}

export async function countOrderRecords(since: Date): Promise<number> {
  await connectToDatabase();
  return OrderModel.countDocuments({ createdAt: { $gte: since } });
}
