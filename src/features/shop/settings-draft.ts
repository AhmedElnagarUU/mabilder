import { moneyToInput, parseMoney } from "../stores/money";
import { updateStoreSchema, type Store, type UpdateStoreInput } from "../stores/types";
import { changedFields } from "./changed-fields";
import { toFieldNames } from "./request";

export type SettingsDraft = {
  style: Store["style"];
  accent: string | null;
  headline: string;
  tagline: string;
  coverUrl: string;
  name: string;
  category: Store["category"];
  whatsapp: string;
  deliveryFee: string;
  slug: string;
};

export function toSettingsDraft(store: Store): SettingsDraft {
  return {
    style: store.style,
    accent: store.accent,
    headline: store.headline,
    tagline: store.tagline,
    coverUrl: store.coverUrl ?? "",
    name: store.name,
    category: store.category,
    whatsapp: store.whatsapp,
    deliveryFee: moneyToInput(store.deliveryFee, store.currency),
    slug: store.slug,
  };
}

// Only what the owner changed, checked with the same rules as the server.
export function readSettingsDraft(
  store: Store,
  draft: SettingsDraft,
): { ok: true; changes: UpdateStoreInput } | { ok: false; fields: string[] } {
  const changes: Record<string, unknown> = changedFields(toSettingsDraft(store), draft);

  if ("coverUrl" in changes) {
    changes.coverUrl = draft.coverUrl.trim() || null;
  }

  if ("deliveryFee" in changes) {
    changes.deliveryFee = parseMoney(draft.deliveryFee.trim() || "0", store.currency);
  }

  const result = updateStoreSchema.safeParse(changes);

  return result.success
    ? { ok: true, changes: result.data }
    : { ok: false, fields: toFieldNames(result.error.issues.map((issue) => ({ path: issue.path.join(".") }))) };
}
