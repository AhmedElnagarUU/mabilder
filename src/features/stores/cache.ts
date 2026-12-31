import { revalidateTag } from "next/cache";

export function storeTag(slug: string): string {
  return `store:${slug}`;
}

// expire: 0 so the next visitor never gets the old store (CODE_RULES forbids Server Actions).
export function clearStoreCache(slug: string): void {
  revalidateTag(storeTag(slug), { expire: 0 });
}
