// The Customize page. The work stays in the seller's browser until they publish it.
import { getTranslations } from "next-intl/server";
import { requireAccess } from "../billing/require-access";
import { getUserAccess } from "../billing/user-access";
import { listPublicProducts } from "../products/service";
import type { PublicProduct } from "../products/types";
import type { NoteName } from "../stores/ending";
import { getOwnerStore, invalidFromZod } from "../stores/service";
import type { Store } from "../stores/types";
import { deliveryText } from "../storefront/delivery-text";
import { lookKey, sameStoreParts, storeKey } from "./look";
import { checkOwnDesign, startContent } from "./own-design";
import { deleteDraftRecord, findCustomizing, saveCustomizing } from "./repository";
import { applyDraft, type DesignResult } from "./service";
import { buildStarters, type Starters } from "./starters";
import { saveOwnSchema, type OwnContent } from "./types";

export type CustomizeStart = {
  store: Store;
  products: PublicProduct[];
  // What the store shows now.
  current: OwnContent;
  // A key of the look the store has now: work in the browser that started from another look is asked about.
  startedFrom: string;
  // The trial or the plan has ended, so nothing can be published.
  ended: boolean;
  // Changes from when the work was still saved on the server, if the store looks as it did then. Used once.
  unfinished: OwnContent | null;
  starters: Starters;
  // What the store says while the seller wrote nothing, in the language of the store.
  defaults: { headline: string; tagline: string; button: string; top: string; menu: string; whatsapp: string; notes: Record<NoteName, { title: string; text: string }> };
};

// The name is left out: it depends on the language of the dashboard.
function sameContent(first: OwnContent, second: OwnContent): boolean {
  const key = ({ design, ...words }: OwnContent) => lookKey({ ...words, design: { ...design, name: "" }, style: null, accent: null });
  return key(first) === key(second) && sameStoreParts(first, second);
}

async function findUnfinished(store: Store, current: OwnContent): Promise<OwnContent | null> {
  const draft = await findCustomizing(store.id);

  if (!draft?.design || draft.customizedFrom !== storeKey(store)) {
    return null;
  }

  const { design, headline, tagline, coverUrl, logo, ending } = draft;
  const content = { design, headline, tagline, coverUrl, logo, ending };

  return sameContent(content, current) ? null : content;
}

async function readTexts(store: Store) {
  const t = await getTranslations({ locale: store.locale, namespace: "storefront" });
  const info = await getTranslations({ locale: store.locale, namespace: "storefront.info" });
  const headline = t(`fallback.${store.category}.headline`);
  const tagline = t(`fallback.${store.category}.tagline`);

  const notes = {
    delivery: { title: t("info.delivery"), text: deliveryText(store, info) },
    payment: { title: t("info.cod"), text: t("info.codText") },
    questions: { title: t("info.questions"), text: t("info.questionsAction") },
  };

  const top = [notes.delivery.text, t("info.cod")].join(" · ");

  return {
    defaults: { headline, tagline, button: t("banner.shop"), top, menu: t("nav.whatsapp"), whatsapp: t("footer.whatsapp"), notes },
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

  const [products, { defaults, starterTexts }, access] = await Promise.all([
    listPublicProducts(store.id),
    readTexts(store),
    getUserAccess(ownerId),
  ]);
  const current = startContent(store, products, designName);

  return {
    store,
    products,
    current,
    startedFrom: storeKey(store),
    ended: access.state === "expired",
    unfinished: await findUnfinished(store, current),
    starters: buildStarters(store, products, starterTexts),
    defaults,
  };
}

// Puts the seller's own design on the store. What the store had before is kept as an earlier look by applyDraft.
// The answer is the key of the new look, so that the work that goes on in the browser starts from it.
export async function publishCustomize(ownerId: string, body: unknown): Promise<DesignResult<string>> {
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
  const applied = await applyDraft(ownerId, draft.id);

  if (!applied.ok) {
    return applied;
  }

  await deleteDraftRecord(store.id, draft.id);
  return { ok: true, value: storeKey(applied.value.store) };
}
