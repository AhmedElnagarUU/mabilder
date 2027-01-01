import { isUserInactive } from "../auth/inactive";
import { requireAccess } from "../billing/require-access";
import { listPublicProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import type { DesignChoices } from "../stores/design";
import {
  getOwnerStore, getStoreById, invalidFromZod, listOtherDesignChoices, setStoreDesign, type InvalidResult,
} from "../stores/service";
import type { PublicStore, Store } from "../stores/types";
import { toPublicStore } from "../storefront/data";
import { checkDesign } from "./checks";
import { buildGuide } from "./guide";
import { guideCode } from "./guide-code";
import { lookKey, lookOfStore, sameStoreParts } from "./look";
import { overlayDraft } from "./overlay";
import { checkOwnDesign, startContent } from "./own-design";
import {
  deleteDraftRecord, findDraft, findDraftByToken, findDrafts, insertDraft, keepLook, pruneDrafts,
} from "./repository";
import { applyChange, changeDesignSchema, MAX_CHANGED_PARTS, splitNewIssues } from "./small-change";
import { saveDraftSchema, type Draft, type DraftSummary, type Issue, type OwnContent } from "./types";

const KEPT_DRAFTS = 12;

export type DesignResult<Value> =
  | { ok: true; value: Value }
  | { ok: false; code: "store_not_found" | "draft_not_found" | "guide_required" | "too_many_changes" }
  | { ok: false; code: "design_rejected"; issues: Issue[] }
  | InvalidResult;

const noStore = { ok: false, code: "store_not_found" } as const;
const noDraft = { ok: false, code: "draft_not_found" } as const;

async function readShop(store: Store): Promise<{ products: PublicProduct[]; others: DesignChoices[] }> {
  const [products, others] = await Promise.all([listPublicProducts(store.id), listOtherDesignChoices(store.id)]);
  return { products, others };
}

type Checked = Omit<OwnContent, "logo" | "ending">;

async function check(store: Store, content: Checked) {
  const { products, others } = await readShop(store);
  const { design, headline, tagline, coverUrl } = content;

  return checkDesign({ design, headline, tagline, coverUrl, products, otherDesigns: others });
}

export async function getDesignGuide(ownerId: string) {
  const store = await getOwnerStore(ownerId);

  if (!store) {
    return noStore;
  }

  const { products, others } = await readShop(store);
  const value = { guide_code: guideCode(store.id), ...buildGuide(store, products, others) };

  return { ok: true, value } as const;
}

// A field that is not sent keeps what the store shows now.
export async function saveDraft(ownerId: string, body: unknown): Promise<DesignResult<Draft>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return noStore;
  }

  const parsed = saveDraftSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { guideCode: code, idea, design, headline, tagline, coverUrl } = parsed.data;

  if (code !== guideCode(store.id)) {
    return { ok: false, code: "guide_required" };
  }

  const content = {
    design,
    headline: headline ?? store.headline,
    tagline: tagline ?? store.tagline,
    coverUrl: coverUrl === undefined ? store.coverUrl : coverUrl,
    style: null,
    accent: null,
  };
  const { mustFix, warnings } = await check(store, content);

  if (mustFix.length > 0) {
    return { ok: false, code: "design_rejected", issues: mustFix };
  }

  const draft = await insertDraft({ ...content, storeId: store.id, idea, warnings, beforeName: "" });
  await pruneDrafts(store.id, [draft.id], KEPT_DRAFTS);

  return { ok: true, value: draft };
}

// What the store shows now, written out as a full design.
async function currentContent(store: Store): Promise<OwnContent> {
  return startContent(store, await listPublicProducts(store.id), store.name.slice(0, 40));
}

export async function getCurrentDesign(ownerId: string): Promise<DesignResult<OwnContent>> {
  const store = await getOwnerStore(ownerId);
  return store ? { ok: true, value: await currentContent(store) } : noStore;
}

// A draft of the look the store has now with a few parts changed. The store itself does not change.
export async function saveSmallChange(ownerId: string, body: unknown): Promise<DesignResult<Draft>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return noStore;
  }

  const parsed = changeDesignSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const { note, design: change, headline, tagline, coverUrl } = parsed.data;

  if (Object.keys(change).length > MAX_CHANGED_PARTS) {
    return { ok: false, code: "too_many_changes" };
  }

  const current = await currentContent(store);
  const content = {
    design: applyChange(current.design, change),
    headline: headline ?? current.headline,
    tagline: tagline ?? current.tagline,
    coverUrl: coverUrl === undefined ? current.coverUrl : coverUrl,
    style: null,
    accent: null,
  };
  const { mustFix, warnings } = await check(store, content);
  const found = splitNewIssues(mustFix, (await check(store, current)).mustFix);

  if (found.refused.length > 0) {
    return { ok: false, code: "design_rejected", issues: found.refused };
  }

  const draft = await insertDraft({
    ...content,
    storeId: store.id,
    idea: note,
    warnings: [...found.warnings, ...warnings],
    beforeName: "",
  });
  await pruneDrafts(store.id, [draft.id], KEPT_DRAFTS);

  return { ok: true, value: draft };
}

function toSummary(draft: Draft, currentKey: string): DraftSummary {
  return {
    id: draft.id,
    name: draft.design?.name ?? "",
    style: draft.style,
    beforeName: draft.beforeName,
    idea: draft.idea,
    previewPath: `/preview/${draft.token}`,
    warnings: draft.warnings,
    inUse: lookKey(draft) === currentKey,
    createdAt: draft.createdAt,
  };
}

export async function listDrafts(ownerId: string): Promise<DesignResult<DraftSummary[]>> {
  const store = await getOwnerStore(ownerId);

  if (!store) {
    return noStore;
  }

  const currentKey = lookKey(lookOfStore(store));
  const drafts = await findDrafts(store.id);

  return { ok: true, value: drafts.map((draft) => toSummary(draft, currentKey)) };
}

// The look the store has now is saved first, so it can always be brought back.
export async function keepCurrentLook(store: Store, beforeName: string, keepIds: string[]): Promise<Draft> {
  const current = lookOfStore(store);
  const kept = await keepLook(
    { ...current, storeId: store.id, idea: "", warnings: [], beforeName },
    lookKey(current),
  );

  await pruneDrafts(store.id, [kept.id, ...keepIds], KEPT_DRAFTS);

  return kept;
}

// A saved earlier look is never checked. A draft the seller saw is not refused for what other stores did since.
async function recheck(store: Store, draft: Draft): Promise<{ refused: Issue[]; warnings: Issue[] }> {
  if (draft.saved || !draft.design) {
    return { refused: [], warnings: [] };
  }

  if (draft.customizedFrom) {
    return { refused: checkOwnDesign(draft.design, await listPublicProducts(store.id)), warnings: [] };
  }

  const { mustFix, warnings } = await check(store, { ...draft, design: draft.design });
  const current = await currentContent(store);
  const found = splitNewIssues(mustFix, (await check(store, current)).mustFix);

  return { refused: found.refused, warnings: [...found.warnings, ...warnings] };
}

export async function applyDraft(
  ownerId: string,
  draftId: string,
): Promise<DesignResult<{ store: Store; warnings: Issue[] }>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return noStore;
  }

  const draft = await findDraft(store.id, draftId);

  if (!draft) {
    return noDraft;
  }

  const sameLook = lookKey(draft) === lookKey(lookOfStore(store));
  const own = draft.customizedFrom ? { logo: draft.logo, ending: draft.ending } : {};

  // Already in use, for example after a second click.
  if (sameLook && (!draft.customizedFrom || sameStoreParts(draft, store))) {
    return { ok: true, value: { store, warnings: [] } };
  }

  const { refused, warnings } = await recheck(store, draft);

  if (refused.length > 0) {
    return { ok: false, code: "design_rejected", issues: refused };
  }

  // The logo and the end of the page are not part of a look, so a new logo or footer alone leaves nothing to go back to.
  if (!sameLook) {
    // Going back to a saved look replaces a design that has a name of its own.
    const beforeName = store.design && draft.saved ? "" : (draft.design?.name ?? draft.beforeName);
    await keepCurrentLook(store, beforeName, [draft.id]);
  }

  const { design, headline, tagline, coverUrl, style, accent } = draft;
  const ready = !design && style ? { style, accent } : {};
  const result = await setStoreDesign(ownerId, { design, headline, tagline, coverUrl, ...ready, ...own });

  if (!result.ok) {
    return result.code === "invalid_request" ? result : noStore;
  }

  return { ok: true, value: { store: result.value, warnings } };
}

export async function deleteDraft(ownerId: string, draftId: string): Promise<DesignResult<true>> {
  const store = await getOwnerStore(ownerId);

  if (!store) {
    return noStore;
  }

  return (await deleteDraftRecord(store.id, draftId)) ? { ok: true, value: true } : noDraft;
}

const NOW = ".now";

// The address of the same preview showing what the store has now.
export function previewPaths(token: string): { previewPath: string; nowPath: string } {
  return { previewPath: `/preview/${token}`, nowPath: `/preview/${token}${NOW}` };
}

export type StorePreview = { store: PublicStore; products: PublicProduct[] };

// A preview shows an unpublished store too: the unguessable token is what gives access.
export async function getPreview(token: string): Promise<StorePreview | null> {
  const now = token.endsWith(NOW);
  const draft = await findDraftByToken(now ? token.slice(0, -NOW.length) : token);
  const store = draft && (await getStoreById(draft.storeId));

  if (!draft || !store || (await isUserInactive(store.ownerId))) {
    return null;
  }

  const shown = toPublicStore(store);

  return {
    store: now ? shown : { ...overlayDraft(shown, draft), ...(draft.customizedFrom && { logo: draft.logo, ending: draft.ending }) },
    products: await listPublicProducts(store.id),
  };
}
