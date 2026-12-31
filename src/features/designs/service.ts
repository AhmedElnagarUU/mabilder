import { isUserInactive } from "../auth/inactive";
import { listPublicProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import { toPublicStore } from "../storefront/data";
import { getStoreById } from "../stores/service";
import type { PublicStore } from "../stores/types";
import { overlayDraft } from "./overlay";
import { findDraftByToken } from "./repository";

// A preview shows an unpublished store too: the unguessable token is what gives access.
export async function getPreview(
  token: string,
): Promise<{ store: PublicStore; products: PublicProduct[] } | null> {
  const draft = await findDraftByToken(token);
  const store = draft && (await getStoreById(draft.storeId));

  if (!draft || !store || (await isUserInactive(store.ownerId))) {
    return null;
  }

  return {
    store: overlayDraft(toPublicStore(store), draft),
    products: await listPublicProducts(store.id),
  };
}
