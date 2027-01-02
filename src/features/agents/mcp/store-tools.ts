import { z } from "zod";
import { getUserAccess } from "../../billing/user-access";
import { countNewOrders } from "../../orders/service";
import { getOwnerProducts, hasActiveProducts } from "../../products/service";
import { stylesFor } from "../../stores/niches";
import { createStore, getOwnerStore, updateStore } from "../../stores/service";
import { storeUrl } from "../../stores/store-url";
import { storeCategories, storeCurrencies, offeredStyles, storeLocales, type Store } from "../../stores/types";
import { appUrl } from "../urls";
import { renameKeys, toCamelCase, toMoney } from "./convert";
import { refuse, unwrap } from "./failures";
import { readShippingArgs, shippingArgs, toShippingOutput } from "./shipping-args";
import { defineTool, readPrice } from "./tool";

function toPublicAddress(slug: string): string {
  const url = storeUrl(slug);
  return url.startsWith("/") ? `${appUrl()}${url}` : url;
}

export function toStoreOutput(store: Store) {
  return {
    name: store.name,
    category: store.category,
    locale: store.locale,
    currency: store.currency,
    whatsapp: store.whatsapp,
    style: store.style,
    accent: store.accent,
    design: store.design?.name ?? null,
    headline: store.headline,
    tagline: store.tagline,
    cover_url: store.coverUrl,
    logo_url: store.logo?.url ?? null,
    delivery_fee: toMoney(store.deliveryFee, store.currency),
    shipping: toShippingOutput(store),
    slug: store.slug,
    url: toPublicAddress(store.slug),
    published: store.published,
    closed_reason: store.closedReason,
    show_whatsapp: store.showWhatsapp,
    seo: {
      title: store.seo.title,
      description: store.seo.description,
      share_image_url: store.seo.shareImageUrl,
      google_verification: store.seo.googleVerification,
    },
    pixels: store.pixels,
  };
}

async function readPlan(userId: string) {
  const access = await getUserAccess(userId);

  return {
    state: access.state,
    ...(access.state === "trial" && { trial_ends_at: access.trialEndsAt?.toISOString() }),
    ...(access.state === "active" && { renews_at: access.renewsAt?.toISOString(), canceled: access.canceled }),
  };
}

export const getStoreTool = defineTool({
  name: "get_store",
  description:
    "Read the seller's store: settings, public address, whether it is published, plan state, " +
    "and how many products and new orders it has. It also lists the ready styles suited to the category " +
    "(suited_styles, best first), or to each category when there is no store yet. Call this first. " +
    "Money is in normal units of the currency.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run(userId) {
    const owned = await getOwnerProducts(userId);
    const plan = await readPlan(userId);

    if (!owned) {
      const suited = Object.fromEntries(storeCategories.map((category) => [category, stylesFor(category)]));
      return { has_store: false, plan, next_step: "Create a store with create_store.", suited_styles: suited };
    }

    return {
      has_store: true,
      store: toStoreOutput(owned.store),
      page_end: owned.store.ending,
      suited_styles: stylesFor(owned.store.category),
      plan,
      product_count: owned.products.length,
      new_order_count: await countNewOrders(userId),
    };
  },
});

export const createStoreTool = defineTool({
  name: "create_store",
  description:
    "Create the seller's store (one per account). Ask the seller for every value: do not guess them. " +
    "locale is the language of the store pages; whatsapp is the number customers can message.",
  schema: z
    .object({
      name: z.string().describe("2 to 60 characters"),
      category: z.enum(storeCategories).describe("What the shop sells: the closest one, or other"),
      locale: z.enum(storeLocales),
      currency: z.enum(storeCurrencies).describe("Cannot be changed later"),
      whatsapp: z.string().describe("Phone number with country code"),
      style: z.enum(offeredStyles).describe("Ready look; take one from get_store's suited_styles for the category"),
    })
    .strict(),
  async run(userId, args) {
    return { store: toStoreOutput(unwrap(await createStore(userId, args))) };
  },
});

export const updateStoreTool = defineTool({
  name: "update_store",
  description:
    "Change store settings; send only what changes. published: true puts the store online (ask the seller first; " +
    "it needs a visible product), false takes it offline. delivery_fee is in normal money (50 means 50 of the " +
    "currency); it is the price everywhere, unless shipping has a price for each governorate. Changing slug changes the store address and breaks links already shared.",
  schema: z
    .object({
      name: z.string(),
      category: z.enum(storeCategories).describe("What the whole store sells: the closest one, or other. A new one changes the ready words and the suited styles; the style, products and own words stay"),
      whatsapp: z.string(),
      style: z.enum(offeredStyles).describe("A ready style (suited_styles of get_store fit the category); it replaces a custom design if one is in use"),
      accent: z.string().nullable().describe("Color such as #aa3355, or null for the default"),
      headline: z.string().describe("Up to 90 characters; empty shows the default"),
      tagline: z.string().describe("Up to 200 characters; empty shows the default"),
      cover_url: z.string().nullable().describe("Public http(s) image address"),
      delivery_fee: z.number().min(0),
      shipping: shippingArgs,
      slug: z.string(),
      published: z.boolean(),
      show_whatsapp: z.boolean().describe("The round WhatsApp icon on every store page"),
    })
    .partial()
    .strict(),
  hints: { idempotentHint: true },
  async run(userId, { delivery_fee, shipping, ...changes }) {
    const store = (await getOwnerStore(userId)) ?? refuse("store_not_found");
    const body = renameKeys(changes, toCamelCase);

    if (delivery_fee !== undefined) {
      body.deliveryFee = readPrice(delivery_fee, store.currency, "delivery_fee");
    }

    if (shipping) {
      body.shipping = readShippingArgs(store, shipping);
    }

    return { store: toStoreOutput(unwrap(await updateStore(userId, body, hasActiveProducts))) };
  },
});
