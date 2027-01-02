import assert from "node:assert/strict";
import { randomInt, randomUUID } from "node:crypto";
import type { Order } from "../../src/features/orders/types";
import type { Product } from "../../src/features/products/types";
import type { Store } from "../../src/features/stores/types";
import { connectToDatabase } from "../../src/shared/db/mongoose";
import { randomIp, request, signUp } from "./client";

export type Owner = { cookie: string; id: string };

export async function createOwner(name: string): Promise<Owner> {
  const cookie = await signUp(name);
  const session = await request("/api/auth/get-session", { cookie, headers: { "x-forwarded-for": randomIp() } });
  // Limited per address like the sign-up, so it has an address of its own too.
  assert.equal(session.status, 200, await session.clone().text());
  const { user } = (await session.json()) as { user: { id: string } };

  return { cookie, id: user.id };
}

export async function updateUser(owner: Owner, update: Record<string, unknown>): Promise<void> {
  assert.ok(process.env.MONGODB_DB_NAME?.endsWith("_test"), "not the test database");
  const mongo = await connectToDatabase();
  await mongo.connection
    .collection("user")
    .updateOne({ _id: new mongo.Types.ObjectId(owner.id) }, update);
}

export function uniqueName(prefix: string): string {
  return `${prefix} ${randomUUID().slice(0, 8)}`;
}

export function storeBody(overrides: Record<string, unknown> = {}) {
  return {
    name: uniqueName("Nile Shop"),
    category: "fashion",
    locale: "en",
    currency: "EGP",
    whatsapp: "01001234567",
    style: "atelier",
    ...overrides,
  };
}

export function productBody(overrides: Record<string, unknown> = {}) {
  return {
    name: "Linen Shirt",
    price: 25_000,
    stock: 10,
    photos: ["https://example.com/shirt.jpg"],
    ...overrides,
  };
}

export async function createStore(owner: Owner, overrides: Record<string, unknown> = {}): Promise<Store> {
  const response = await request("/api/store", { method: "POST", cookie: owner.cookie, body: storeBody(overrides) });
  assert.equal(response.status, 201, await response.clone().text());
  return ((await response.json()) as { store: Store }).store;
}

export function patchStore(owner: Owner, body: unknown): Promise<Response> {
  return request("/api/store", { method: "PATCH", cookie: owner.cookie, body });
}

export async function addProduct(owner: Owner, overrides: Record<string, unknown> = {}): Promise<Product> {
  const response = await request("/api/products", { method: "POST", cookie: owner.cookie, body: productBody(overrides) });
  assert.equal(response.status, 201, await response.clone().text());
  return ((await response.json()) as { product: Product }).product;
}

export async function readProduct(owner: Owner, productId: string): Promise<Product> {
  const response = await request("/api/products", { cookie: owner.cookie });
  const { products } = (await response.json()) as { products: Product[] };
  const product = products.find((candidate) => candidate.id === productId);
  assert.ok(product, "product not found");
  return product;
}

export async function publish(owner: Owner): Promise<void> {
  const response = await patchStore(owner, { published: true });
  assert.equal(response.status, 200, await response.clone().text());
}

// Each call is a new visitor unless an ip is given, so the rate limit does not get in the way.
export function visitorAddress(): string {
  return `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;
}

export function orderBody(
  items: { productId: string; quantity: number; size?: string | null }[],
  expectedTotal: number,
  overrides: Record<string, unknown> = {},
) {
  return {
    requestId: randomUUID(),
    customer: { name: "Sara Ali", phone: "01001234567", city: "Cairo", address: "12 Tahrir Street" },
    items,
    expectedTotal,
    ...overrides,
  };
}

export function postOrder(slug: string, body: unknown, ip = visitorAddress()): Promise<Response> {
  return request(`/api/public/stores/${slug}/orders`, {
    method: "POST",
    body,
    headers: { "x-forwarded-for": ip },
  });
}

export async function listOrders(owner: Owner): Promise<Order[]> {
  const response = await request("/api/orders", { cookie: owner.cookie });
  assert.equal(response.status, 200);
  return ((await response.json()) as { orders: Order[] }).orders;
}

export function patchOrder(owner: Owner, orderId: string, status: string): Promise<Response> {
  return request(`/api/orders/${orderId}`, { method: "PATCH", cookie: owner.cookie, body: { status } });
}

export async function readCode(response: Response): Promise<string> {
  return ((await response.json()) as { code: string }).code;
}
