export const storeStates = ["open", "not_open", "closed"] as const;

// "closed": BOCHKE closed it. "not_open": the seller has not published it.
export type StoreState = (typeof storeStates)[number];

export function storeState(store: { published: boolean; closedReason: string | null }): StoreState {
  if (store.closedReason) {
    return "closed";
  }

  return store.published ? "open" : "not_open";
}
