// The Customize page: one unlisted working draft per store, which the live preview shows.
// Putting it on the store is applyDraft, like any other design.
import { createHash } from "node:crypto";
import { getTranslations } from "next-intl/server";
import { requireAccess } from "../billing/require-access";
import { listPublicProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import { getOwnerStore, invalidFromZod } from "../stores/service";
import type { Store } from "../stores/types";
import { lookKey, lookOfStore, sameLogo } from "./look";
import { checkOwnDesign, startContent } from "./own-design";
import { findCustomizing, saveCustomizing } from "./repository";
import { previewPaths, type DesignResult } from "./service";
import { buildStarters, type Starters } from "./starters";
import { saveOwnSchema, type OwnContent } from "./types";

export type CustomizeStart = {
  store: Store;
  products: PublicProduct[];
  // What the store shows now.
  current: OwnContent;
  // Changes that were not put on the store yet, if the store still looks as it did then.
  unfinished: OwnContent | null;
  starters: Starters;
  // What the first screen says while the seller wrote nothing, in the language of the store.
  defaults: { headline: string; tagline: string; button: string };
};

export type SavedPreview = { id: string; previewPath: string; nowPath: string };

function storeKey(store: Store): string {
  return createHash("sha256").update(lookKey(lookOfStore(store)) + JSON.stringify(store.logo)).digest("base64url");
}

// The name is left out: it depends on the language of the dashboard.
function sameContent(first: OwnContent, second: OwnContent): boolean {
  const key = ({ design, ...words }: OwnContent) => lookKey({ ...words, design: { ...design, name: "" }, style: null, accent: null });
  return key(first) === key(second) && sameLogo(first.logo, second.logo);
}

async function findUnfinished(store: Store, current: OwnContent): Promise<OwnContent | null> {
  const draft = await findCustomizing(store.id);

  if (!draft?.design || draft.customizedFrom !== storeKey(store)) {
    return null;
  }

  const { design, headline, tagline, coverUrl, logo } = draft;
  const content = { design, headline, tagline, coverUrl, logo };

  return sameContent(content, current) ? null : content;
}

async function readTexts(store: Store) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const headline = t(`fallback.${store.category}.headline`);
  const tagline = t(`fallback.${store.category}.tagline`);

  return {
    defaults: { headline, tagline, button: t("banner.shop") },
    starterTexts: {
      headline,
      storyTitle: t("starters.storyTitle", { name: store.name }).slice(0, 80),
      storyText: tagline,
      bannerTitle: t("starters.bannerTitle"),
      bannerText: t("starters.bannerText"),
      ticker: [t("info.cod"), t("starters.ticker.order"), t("starters.ticker.ask")],
      questionsTitle: t("starters.questionsTitle"),
      questions: (["order", "pay", "ask"] as const).map((name) => ({
        question: t(`starters.questions.${name}.question`),
        answer: t(`starters.questions.${name}.answer`),
      })),
    },
  };
}

export async function openCustomize(ownerId: string, designName: string): Promise<CustomizeStart | null> {
  const store = await getOwnerStore(ownerId);

  if (!store) {
    return null;
  }

  const [products, { defaults, starterTexts }] = await Promise.all([listPublicProducts(store.id), readTexts(store)]);
  const current = startContent(store, products, designName);

  return {
    store,
    products,
    current,
    unfinished: await findUnfinished(store, current),
    starters: buildStarters(store, products, starterTexts),
    defaults,
  };
}

export async function saveCustomize(ownerId: string, body: unknown): Promise<DesignResult<SavedPreview>> {
  await requireAccess(ownerId);

  const store = await getOwnerStore(ownerId);

  if (!store) {
    return { ok: false, code: "store_not_found" };
  }

  const parsed = saveOwnSchema.safeParse(body);

  if (!parsed.success) {
    return invalidFromZod(parsed.error);
  }

  const issues = checkOwnDesign(parsed.data.design, await listPublicProducts(store.id));

  if (issues.length > 0) {
    return { ok: false, code: "design_rejected", issues };
  }

  const draft = await saveCustomizing(
    { ...parsed.data, storeId: store.id, idea: "", warnings: [], beforeName: "", style: null, accent: null },
    storeKey(store),
  );

  return { ok: true, value: { id: draft.id, ...previewPaths(draft.token) } };
}
