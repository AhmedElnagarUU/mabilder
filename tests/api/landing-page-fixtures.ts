import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { LandingPage } from "../../src/features/landing-pages/types";
import { request } from "./client";
import { uniqueName, visitorAddress, type Owner } from "./store-fixtures";

export const PAGE_PRICE = 30_000;
export const PAGE_FEE = 4_000;

export function pageBody(overrides: Record<string, unknown> = {}) {
  return { name: uniqueName("Lamp Offer"), template: "gadget", locale: "en", ...overrides };
}

export function pageProduct(overrides: Record<string, unknown> = {}) {
  return { name: "Desk Lamp", price: PAGE_PRICE, stock: 10, photos: ["https://example.com/lamp.jpg"], ...overrides };
}

export function postPage(owner: Owner, body: unknown): Promise<Response> {
  return request("/api/pages", { method: "POST", cookie: owner.cookie, body });
}

export async function readPage(response: Response): Promise<LandingPage> {
  const text = await response.text();
  assert.ok(response.ok, text);
  return (JSON.parse(text) as { page: LandingPage }).page;
}

export async function createPage(owner: Owner, overrides: Record<string, unknown> = {}): Promise<LandingPage> {
  return readPage(await postPage(owner, pageBody(overrides)));
}

export async function getPage(owner: Owner, id: string): Promise<LandingPage> {
  return readPage(await request(`/api/pages/${id}`, { cookie: owner.cookie }));
}

export async function listPages(owner: Owner): Promise<LandingPage[]> {
  const response = await request("/api/pages", { cookie: owner.cookie });
  assert.equal(response.status, 200);
  return ((await response.json()) as { pages: LandingPage[] }).pages;
}

// On the version the page has now, unless the changes name another.
export async function patchPage(owner: Owner, id: string, changes: Record<string, unknown>): Promise<Response> {
  const version = changes.version ?? (await getPage(owner, id)).version;
  return request(`/api/pages/${id}`, { method: "PATCH", cookie: owner.cookie, body: { version, ...changes } });
}

export async function linkPage(owner: Owner, id: string, link: Record<string, unknown>): Promise<Response> {
  const { version } = await getPage(owner, id);
  return request(`/api/pages/${id}/link`, { method: "POST", cookie: owner.cookie, body: { version, ...link } });
}

export function undoPage(owner: Owner, id: string): Promise<Response> {
  return request(`/api/pages/${id}/undo`, { method: "POST", cookie: owner.cookie });
}

export function deletePage(owner: Owner, id: string): Promise<Response> {
  return request(`/api/pages/${id}`, { method: "DELETE", cookie: owner.cookie });
}

export function withHeadline(page: LandingPage, headline = "Light for your desk") {
  return page.sections.map((section) => (section.type === "hero" ? { ...section, headline } : section));
}

// A page with its own product, ready and online.
export async function publishOwnPage(
  owner: Owner,
  product: Record<string, unknown> = {},
  changes: Record<string, unknown> = {},
): Promise<LandingPage> {
  const page = await createPage(owner, { product: pageProduct(product) });
  const ready = { whatsapp: "01001234567", deliveryFee: PAGE_FEE, sections: withHeadline(page), published: true };
  return readPage(await patchPage(owner, page.id, { ...ready, ...changes }));
}

export async function publishLinkedPage(owner: Owner, productId: string): Promise<LandingPage> {
  const page = await createPage(owner, { productId });
  return readPage(await patchPage(owner, page.id, { sections: withHeadline(page), published: true }));
}

export function pageOrderBody(expectedTotal: number, overrides: Record<string, unknown> = {}) {
  return {
    requestId: randomUUID(),
    customer: { name: "Sara Ali", phone: "01001234567", city: "Cairo", address: "12 Tahrir Street" },
    size: null,
    quantity: 1,
    expectedTotal,
    website: "",
    ...overrides,
  };
}

export function postPageOrder(slug: string, body: unknown, ip = visitorAddress()): Promise<Response> {
  return request(`/api/public/pages/${slug}/orders`, { method: "POST", body, headers: { "x-forwarded-for": ip } });
}
