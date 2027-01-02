// The pages of a store that hold words. Without zod: browser code reads it too.

// Every store has these. They stay hidden until the seller has read them and turned them on.
export const readyPages = ["about", "contact", "delivery", "questions"] as const;
// What a page of the seller's own can start from.
export const pageTemplates = ["empty", "sizes", "returns", "order", "branches"] as const;

export type ReadyPage = (typeof readyPages)[number];
export type PageTemplate = (typeof pageTemplates)[number];

// Addresses other pages have, in the store and in the dashboard.
export const takenAddresses = [...readyPages, "products", "cart", "c", "p", "new", "order", "api", "store", "preview"];

export function toReadyPage(slug: string): ReadyPage | null {
  return readyPages.find((name) => name === slug) ?? null;
}

export function toTemplate(name: string): PageTemplate | null {
  return pageTemplates.find((template) => template === name) ?? null;
}
