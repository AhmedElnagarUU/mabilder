import { recordActivity } from "../activity/service";
import { getUserAccess } from "../billing/user-access";
import { notify } from "../notifications/service";
import { countOrdersByStore } from "../orders/service";
import { countProductsByStore } from "../products/service";
import { countStores, listStores, setStoreClosed } from "../stores/directory";
import { pixelNames } from "../stores/marketing";
import { nicheThumb } from "../stores/niches";
import { getStoreById } from "../stores/service";
import { storeState } from "../stores/state";
import type { Store } from "../stores/types";
import { toUserPlan } from "./plans";
import { findUser, findUsersByIds } from "./repository";
import {
  ADMIN_ACTOR_ID,
  STORES_PAGE_SIZE,
  closeStoreSchema,
  storeListQuerySchema,
  type AdminStoreDetail,
  type StoreListItem,
  type StoreListPage,
} from "./types";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export type StoreChangeResult = "ok" | "not_found" | "invalid_request";

function toItem(store: Store, ownerName: string, products: number, orders: number): StoreListItem {
  return {
    id: store.id,
    ownerId: store.ownerId,
    ownerName,
    name: store.name,
    slug: store.slug,
    category: store.category,
    imageUrl: store.logo?.url ?? nicheThumb(store.category),
    state: storeState(store),
    products,
    orders,
    createdAt: store.createdAt,
  };
}

export async function listAdminStores(queryInput: unknown): Promise<StoreListPage> {
  const { page, ...filter } = storeListQuerySchema.parse(queryInput ?? {});
  const [total, stores] = await Promise.all([
    countStores(filter),
    listStores(filter, (page - 1) * STORES_PAGE_SIZE, STORES_PAGE_SIZE),
  ]);
  const ids = stores.map((store) => store.id);
  const [owners, products, orders] = await Promise.all([
    findUsersByIds(stores.map((store) => store.ownerId)),
    countProductsByStore(ids),
    countOrdersByStore(ids),
  ]);

  return {
    items: stores.map((store) =>
      toItem(
        store,
        owners.get(store.ownerId)?.name ?? "",
        products.get(store.id)?.total ?? 0,
        orders.get(store.id) ?? 0,
      ),
    ),
    total,
    page,
    pageSize: STORES_PAGE_SIZE,
    pageCount: Math.max(1, Math.ceil(total / STORES_PAGE_SIZE)),
  };
}

export async function getAdminStore(storeId: string, now: Date = new Date()): Promise<AdminStoreDetail | null> {
  const store = await getStoreById(storeId);

  if (!store) {
    return null;
  }

  const [owner, access, products, orders, recentOrders] = await Promise.all([
    findUser(store.ownerId),
    getUserAccess(store.ownerId, now),
    countProductsByStore([store.id]),
    countOrdersByStore([store.id]),
    countOrdersByStore([store.id], new Date(now.getTime() - WEEK_MS)),
  ]);
  const counts = products.get(store.id) ?? { total: 0, soldOut: 0 };

  return {
    ...toItem(store, owner?.name ?? "", counts.total, orders.get(store.id) ?? 0),
    ownerEmail: owner?.email ?? "",
    ownerInactive: owner?.inactive ?? false,
    plan: toUserPlan(access),
    locale: store.locale,
    look: store.design?.name ?? store.style,
    pixels: pixelNames.filter((name) => store.pixels[name]),
    soldOut: counts.soldOut,
    orders7Days: recentOrders.get(store.id) ?? 0,
    closedReason: store.closedReason,
  };
}

export async function closeStore(storeId: string, input: unknown): Promise<StoreChangeResult> {
  const parsed = closeStoreSchema.safeParse(input);

  if (!parsed.success) {
    return "invalid_request";
  }

  const { reason } = parsed.data;
  const result = await setStoreClosed(storeId, reason);

  if (result?.changed) {
    const userId = result.store.ownerId;
    await recordActivity({ userId, actorId: ADMIN_ACTOR_ID, type: "store_closed" });
    await notify(userId, "store_closed", { reason });
  }

  return result ? "ok" : "not_found";
}

export async function reopenStore(storeId: string): Promise<StoreChangeResult> {
  const result = await setStoreClosed(storeId, null);

  if (result?.changed) {
    const userId = result.store.ownerId;
    await recordActivity({ userId, actorId: ADMIN_ACTOR_ID, type: "store_opened" });
    await notify(userId, "store_opened", {});
  }

  return result ? "ok" : "not_found";
}
