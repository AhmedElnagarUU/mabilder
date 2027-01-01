// The Themes page: every ready look with the seller's own store in it, and using one.
import { z } from "zod";
import { requireAccess } from "../billing/require-access";
import { getOwnerStore, invalidFromZod, setStoreDesign } from "../stores/service";
import { offeredStyles, type Store } from "../stores/types";
import { loadStoreProducts, toPublicStore } from "../storefront/data";
import { lookKey, lookOfStore } from "./look";
import { overlayDraft } from "./overlay";
import { keepCurrentLook, type DesignResult, type StorePreview } from "./service";
import type { ThemeChoice } from "./theme-choice";
import type { DraftContent } from "./types";

const applyThemeSchema = z.object({ style: z.enum(offeredStyles) }).strict();

// The theme with its own colours. The words and the photo stay the store's.
function themeContent(store: Store, style: Store["style"]): DraftContent {
  const { headline, tagline, coverUrl } = store;
  return { design: null, headline, tagline, coverUrl, style, accent: null };
}

// Nothing is saved for a preview: only the signed-in owner can open it.
export async function previewTheme(ownerId: string, choice: ThemeChoice): Promise<StorePreview | null> {
  const store = await getOwnerStore(ownerId);

  if (!store) {
    return null;
  }

  const shown = toPublicStore(store);

  return {
    store: choice === "now" ? shown : overlayDraft(shown, themeContent(store, choice)),
    products: await loadStoreProducts(store),
  };
}

// beforeId: the saved look that was replaced, to go back to. null when the theme was already in use.
export async function applyTheme(ownerId: string, body: unknown): Promise<DesignResult<{ beforeId: string | null }>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return { ok: false, code: "store_not_found" };
  }

  const parsed = applyThemeSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const content = themeContent(store, parsed.data.style);

  if (lookKey(content) === lookKey(lookOfStore(store))) {
    return { ok: true, value: { beforeId: null } };
  }

  const before = await keepCurrentLook(store, "", []);
  const result = await setStoreDesign(ownerId, content);

  if (!result.ok) {
    return result.code === "invalid_request" ? result : { ok: false, code: "store_not_found" };
  }

  return { ok: true, value: { beforeId: before.id } };
}
