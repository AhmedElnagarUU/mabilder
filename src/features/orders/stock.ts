// Takes stock and puts it back: from a store product, or from the page that sells its own product.
import { returnPageStock, reservePageStock } from "../landing-pages/service";
import { reserveStock, returnStock } from "../products/service";
import { clearStoreCache } from "../stores/cache";
import type { Store } from "../stores/types";

export type Quantities = [productId: string, quantity: number][];

// An item of a page that is not linked to the store carries the page's own id.
export type StockPlace = { store: Store | null; pageId?: string };

// Returns the product that is sold out, or null when everything was taken. A failure leaves the stock as it was.
export async function takeStock(place: StockPlace, quantities: Quantities): Promise<string | null> {
  const { store, pageId } = place;
  const taken: Quantities = [];
  let soldOut = false;

  try {
    for (const [productId, quantity] of quantities) {
      const ownProduct = productId === pageId;
      const result = ownProduct
        ? await reservePageStock(productId, quantity)
        : store && (await reserveStock(store.id, productId, quantity));

      if (!result) {
        await putStockBack(place, taken);
        return productId;
      }

      taken.push([productId, quantity]);
      soldOut ||= !ownProduct && result.remaining === 0;
    }
  } catch (error) {
    await putStockBack(place, taken);
    throw error;
  }

  if (store && soldOut) {
    clearStoreCache(store.slug);
  }

  return null;
}

// The store page changes only when a product stops being sold out.
export async function putStockBack({ store, pageId }: StockPlace, quantities: Quantities): Promise<void> {
  let restocked = false;

  for (const [productId, quantity] of quantities) {
    if (productId === pageId) {
      await returnPageStock(productId, quantity);
    } else if (store) {
      const result = await returnStock(store.id, productId, quantity);
      restocked ||= result?.remaining === quantity;
    }
  }

  if (store && restocked) {
    clearStoreCache(store.slug);
  }
}
