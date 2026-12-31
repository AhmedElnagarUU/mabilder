// The Customize page: one unlisted working draft per store, which the live preview shows.
// Putting it on the store is applyDraft, like any other design.
import { requireAccess } from "../billing/require-access";
import { listPublicProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import { getOwnerStore, invalidFromZod } from "../stores/service";
import type { Store } from "../stores/types";
import { lookKey } from "./look";
import { checkOwnDesign, startContent } from "./own-design";
import { findCustomizing, saveCustomizing } from "./repository";
import type { DesignResult } from "./service";
import { saveOwnSchema, type OwnContent } from "./types";

export type CustomizeStart = {
  store: Store;
  products: PublicProduct[];
  // What the store shows now.
  current: OwnContent;
  // Changes that were not put on the store yet, if the store still looks as it did then.
  unfinished: OwnContent | null;
};

// The name is left out: it depends on the language of the dashboard.
function contentKey({ design, headline, tagline, coverUrl }: OwnContent): string {
  return lookKey({ design: { ...design, name: "" }, headline, tagline, coverUrl, style: null, accent: null });
}

async function findUnfinished(storeId: string, current: OwnContent): Promise<OwnContent | null> {
  const draft = await findCustomizing(storeId);
  const currentKey = contentKey(current);

  if (!draft?.design || draft.customizedFrom !== currentKey) {
    return null;
  }

  const { design, headline, tagline, coverUrl } = draft;
  const content = { design, headline, tagline, coverUrl };

  return contentKey(content) === currentKey ? null : content;
}

export async function openCustomize(ownerId: string, designName: string): Promise<CustomizeStart | null> {
  const store = await getOwnerStore(ownerId);

  if (!store) {
    return null;
  }

  const products = await listPublicProducts(store.id);
  const current = startContent(store, products, designName);

  return { store, products, current, unfinished: await findUnfinished(store.id, current) };
}

export async function saveCustomize(
  ownerId: string,
  body: unknown,
): Promise<DesignResult<{ id: string; previewPath: string }>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return { ok: false, code: "store_not_found" };
  }

  const parsed = saveOwnSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const products = await listPublicProducts(store.id);
  const issues = checkOwnDesign(parsed.data.design, products);

  if (issues.length > 0) {
    return { ok: false, code: "design_rejected", issues };
  }

  const startedFrom = contentKey(startContent(store, products, parsed.data.design.name));
  const draft = await saveCustomizing(
    { ...parsed.data, storeId: store.id, idea: "", warnings: [], beforeName: "", style: null, accent: null },
    startedFrom,
  );

  return { ok: true, value: { id: draft.id, previewPath: `/preview/${draft.token}` } };
}
