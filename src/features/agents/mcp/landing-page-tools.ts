import { z } from "zod";
import { createPage, deletePage, getPage, linkPage, listPages, undoPage, updatePage } from "../../landing-pages/service";
import { defaultTheme, starterSections } from "../../landing-pages/starters";
import {
  MAX_PAGES, pageSectionSchema, pageTemplates, pageThemes, updatePageSchema,
  type LandingPage, type PageProduct, type PageSection, type PageSectionType, type PageTemplate,
} from "../../landing-pages/types";
import { pixelNames } from "../../stores/pixels";
import { invalidFromZod } from "../../stores/service";
import { storeCurrencies, storeLocales, type StoreCurrency } from "../../stores/types";
import { renameKeys, toCamelCase, toMoney } from "./convert";
import { describeMissing, refuse, unwrap } from "./failures";
import { defineTool, describeIssues, readPrice, ToolRefusal } from "./tool";

const sectionTypes = pageSectionSchema.options.map((option) => option.shape.type.value) as [PageSectionType, ...PageSectionType[]];

const bestFor: Record<PageTemplate, string> = {
  "quick-offer": "One simple product that people buy quickly: short, with the order form early",
  beauty: "Skin care, make-up, perfume and personal care",
  gadget: "Devices and tools whose details matter",
  fashion: "Clothes, shoes, bags and accessories, where the photos sell",
  "home-kitchen": "Things for the home and the kitchen, with how to use them",
  story: "A handmade or special product with a true story behind it",
};

const partUse: Record<PageSectionType, string> = {
  hero: "First screen: headline, short text and a small badge. Always the first part",
  benefits: "What the customer gains",
  gallery: "The product's photos",
  specs: "Facts such as size, material or weight",
  steps: "How to use it or how the order works",
  story: "A longer true text, with one photo if there is one",
  reviews: "Only words of the seller's own real customers, as the seller gives them. Leave it empty otherwise",
  faq: "Questions and answers",
  order: "The order form. Always on the page",
};

const pageId = z.string().max(40).describe("The id in list_landing_pages");
const version = z.number().int().min(1).describe("The version in the latest answer about this page, so newer work of the seller is not overwritten");

const productFields = z
  .object({
    name: z.string().describe("Up to 120 characters"),
    description: z.string().describe("Only facts given by the seller"),
    price: z.number().describe("Normal money of the page's currency, for example 250.5"),
    old_price: z.number().nullable().describe("A real earlier price, higher than price; null for none"),
    stock: z.number().int().describe("How many are available; 0 shows the product as sold out"),
    sizes: z.array(z.string()).describe("Up to 15 sizes; empty when the product has none"),
    photos: z.array(z.string()).max(8).describe("Public http(s) image addresses, the first is the main photo"),
  })
  .partial()
  .strict();

const ownFields = {
  product: productFields,
  currency: z.enum(storeCurrencies),
  whatsapp: z.string().describe("Number customers can message, with country code"),
  delivery_fee: z.number().min(0).describe("Normal money: 50 means 50 of the currency"),
};

const sectionChange = z
  .object({
    type: z.enum(sectionTypes),
    hidden: z.boolean().describe("true takes the part off the page and keeps its words; not for hero and order"),
    headline: z.string().describe("hero"),
    badge: z.string().describe("hero: a few words, never an invented discount"),
    title: z.string().describe("Every part except hero"),
    text: z.string().describe("hero and story"),
    photo: z.string().nullable().describe("story: public http(s) image address"),
    note: z.string().describe("order"),
    items: z
      .array(
        z
          .object({
            title: z.string(), text: z.string(), label: z.string(), value: z.string(),
            name: z.string(), rating: z.number(), question: z.string(), answer: z.string(),
          })
          .partial()
          .strict(),
      )
      .describe(
        "The whole new list of the part. benefits and steps: title, text. specs: label, value. " +
          "reviews: name, text, rating 1 to 5 (real customers only). faq: question, answer",
      ),
  })
  .partial()
  .required({ type: true })
  .strict();

type ProductChanges = z.output<typeof productFields>;
type SectionChange = z.output<typeof sectionChange>;

function toPageSummary(page: LandingPage) {
  return {
    id: page.id,
    name: page.name,
    template: page.template,
    theme: page.theme,
    locale: page.locale,
    published: page.published,
    linked: page.linked,
    product_name: page.product.name,
    url: page.url,
    preview_url: page.previewUrl,
    missing: page.missing,
    version: page.version,
    updated_at: page.updatedAt,
  };
}

function toPageOutput(page: LandingPage) {
  const { product, currency } = page;

  return {
    ...toPageSummary(page),
    slug: page.slug,
    accent: page.accent,
    product_id: page.productId,
    product: {
      name: product.name,
      description: product.description,
      price: toMoney(product.price, currency),
      old_price: product.oldPrice === null ? null : toMoney(product.oldPrice, currency),
      stock: product.stock,
      sizes: product.sizes,
      photos: product.photos,
    },
    currency,
    whatsapp: page.whatsapp,
    delivery_fee: toMoney(page.deliveryFee, currency),
    show_whatsapp: page.showWhatsapp,
    sections: page.sections,
    pixels: page.pixels,
  };
}

// The service takes camelCase fields and prices in minor units.
function toProductInput({ price, old_price, ...fields }: ProductChanges, currency: StoreCurrency) {
  return {
    ...fields,
    ...(price !== undefined && { price: readPrice(price, currency, "price") }),
    ...(old_price !== undefined && { oldPrice: old_price === null ? null : readPrice(old_price, currency, "old_price") }),
  };
}

// The same numbers in another currency: dinars have three decimals, the others two.
function inCurrency(product: PageProduct, from: StoreCurrency, to: StoreCurrency): PageProduct {
  const move = (amount: number) => readPrice(toMoney(amount, from), to, "price");
  return { ...product, price: move(product.price), oldPrice: product.oldPrice === null ? null : move(product.oldPrice) };
}

type OwnChanges = { product?: ProductChanges; currency?: StoreCurrency; whatsapp?: string | null; delivery_fee?: number };

function toOwnInput(page: LandingPage, { product, currency = page.currency, whatsapp, delivery_fee }: OwnChanges) {
  const moved = currency !== page.currency;
  const fee = delivery_fee ?? toMoney(page.deliveryFee, page.currency);

  return {
    ...(moved && { currency }),
    ...((moved || product) && {
      product: { ...inCurrency(page.product, page.currency, currency), ...toProductInput(product ?? {}, currency) },
      // So that items sold meanwhile are not put back.
      stockBefore: page.product.stock,
    }),
    ...((moved || delivery_fee !== undefined) && { deliveryFee: readPrice(fee, currency, "delivery_fee") }),
    ...(whatsapp !== undefined && { whatsapp }),
  };
}

function changeSection(sections: PageSection[], change: SectionChange): PageSection {
  const present = sections.find((section) => section.type === change.type);
  const parsed = pageSectionSchema.safeParse({ ...present, ...change });

  if (!parsed.success) {
    const issues = parsed.error.issues.map(({ path, message }) => ({ path: [`sections (${change.type})`, ...path].join("."), message }));
    throw new ToolRefusal(describeIssues(issues));
  }

  return parsed.data;
}

// A part the page does not have yet goes before the order form.
function putSection(sections: PageSection[], section: PageSection): PageSection[] {
  if (sections.some(({ type }) => type === section.type)) {
    return sections.map((present) => (present.type === section.type ? section : present));
  }

  const end = sections.findIndex(({ type }) => type === "order");
  return [...sections.slice(0, end), section, ...sections.slice(end)];
}

function orderSections(sections: PageSection[], order: PageSectionType[]): PageSection[] {
  const ordered = order.flatMap((type) => sections.filter((section) => section.type === type));

  if (order.length !== sections.length || new Set(ordered).size !== sections.length) {
    throw new ToolRefusal(`order must list each part of this page once: ${sections.map(({ type }) => type).join(", ")}.`);
  }

  return ordered;
}

function toSections(present: PageSection[], changes: SectionChange[], order?: PageSectionType[]): PageSection[] {
  const changed = changes.reduce((sections, change) => putSection(sections, changeSection(sections, change)), present);
  return order ? orderSections(changed, order) : changed;
}

// Checked before the page is made, so a wrong price does not leave half a page behind.
function readOwnSettings({ product, currency, whatsapp, delivery_fee }: OwnChanges) {
  if (!currency && !whatsapp) {
    return null;
  }

  const own = {
    ...(currency && { currency }),
    ...(currency && product && { product: toProductInput(product, currency) }),
    ...(currency && delivery_fee !== undefined && { deliveryFee: readPrice(delivery_fee, currency, "delivery_fee") }),
    ...(whatsapp && { whatsapp }),
  };
  const parsed = updatePageSchema.safeParse({ ...own, version: 1 });

  return parsed.success ? own : unwrap(invalidFromZod(parsed.error));
}

function nextStep(page: LandingPage) {
  const missing = page.missing.length > 0 ? ` Before it can be published: ${describeMissing(page.missing)}.` : "";
  return { next_step: `Write its words with update_landing_page, then show the seller the preview_url.${missing}` };
}

async function requirePage(userId: string, id: string): Promise<LandingPage> {
  return (await getPage(userId, id)) ?? refuse("page_not_found");
}

export const listPageTemplatesTool = defineTool({
  name: "list_page_templates",
  description:
    "The ready landing pages: what each template is best for and its parts, the color themes, and every part a page " +
    "can have with its fields and limits. Call this before create_landing_page, show the seller the templates and themes " +
    "that fit, and let them choose.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run() {
    return {
      templates: pageTemplates.map((template) => ({
        template,
        best_for: bestFor[template],
        default_theme: defaultTheme(template),
        parts: starterSections(template, "en").map(({ type }) => type),
      })),
      themes: pageThemes,
      parts: pageSectionSchema.options.map((option) => ({
        type: option.shape.type.value,
        use: partUse[option.shape.type.value],
        fields: z.toJSONSchema(option, { io: "input" }).properties,
      })),
      page_limit: MAX_PAGES,
    };
  },
});

export const listLandingPagesTool = defineTool({
  name: "list_landing_pages",
  description:
    "The seller's landing pages, newest first: id, name, address, preview, whether each is published, and what is missing. " +
    "used and limit show how many pages the seller has and may have; drafts count.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run(userId) {
    const pages = await listPages(userId);
    return { pages: pages.map(toPageSummary), used: pages.length, limit: MAX_PAGES };
  },
});

export const getLandingPageTool = defineTool({
  name: "get_landing_page",
  description:
    "Read one landing page, whole: its product, settings, every part with its words, its address (url, works once " +
    "published), preview_url, what is missing before it can be published, and the version the changing tools need. " +
    "Money is in normal units of the page's currency.",
  schema: z.object({ page_id: pageId }).strict(),
  hints: { readOnlyHint: true },
  async run(userId, { page_id }) {
    return { page: toPageOutput(await requirePage(userId, page_id)) };
  },
});

export const createLandingPageTool = defineTool({
  name: "create_landing_page",
  description:
    `Create a landing page that sells one product (up to ${MAX_PAGES} pages, no store needed). Call list_page_templates first, show ` +
    "the seller the templates and let them choose. Ask for the facts: never invent a price, discount, stock, review or anything " +
    "about the product. Send product_id for a product of the store (its price, stock, WhatsApp and delivery fee then come from " +
    "the store), or product with currency, whatsapp and delivery_fee for a page of its own. It is always a draft: write its " +
    "words with update_landing_page, give the seller the preview_url, and say what is missing.",
  schema: z
    .object({
      template: z.enum(pageTemplates),
      theme: z.enum(pageThemes).optional().describe("Left out: the one that suits the template"),
      locale: z.enum(storeLocales).describe("The language of the page; it cannot be mixed"),
      name: z.string().describe("2 to 60 characters. For the seller's lists; the first address is made from it"),
      product_id: z.string().max(40).optional().describe("The id in list_products; leave out the fields below"),
      product: ownFields.product.optional().describe("The page's own product, when it is not in the store"),
      currency: ownFields.currency.optional().describe("Needed with product or delivery_fee"),
      whatsapp: ownFields.whatsapp.optional(),
      delivery_fee: ownFields.delivery_fee.optional(),
    })
    .strict()
    .refine((page) => !page.product_id || !(page.product || page.currency || page.whatsapp || page.delivery_fee !== undefined), {
      path: ["product_id"],
      message: "With product_id, leave out product, currency, whatsapp and delivery_fee: they come from the store",
    })
    .refine((page) => page.currency || !(page.product || page.delivery_fee !== undefined), {
      path: ["currency"],
      message: "Say which currency the prices are in",
    }),
  async run(userId, { product_id, product, currency, whatsapp, delivery_fee, ...settings }) {
    const own = readOwnSettings({ product, currency, whatsapp, delivery_fee });
    const page = unwrap(await createPage(userId, { ...settings, ...(product_id && { productId: product_id }) }));
    const filled = own ? unwrap(await updatePage(userId, page.id, { ...own, version: page.version })) : page;

    return { page: toPageOutput(filled), ...nextStep(filled) };
  },
});

export const updateLandingPageTool = defineTool({
  name: "update_landing_page",
  description:
    "Change a landing page; send page_id, the version of get_landing_page and only what changes. A published page changes " +
    "for customers at once, so show the seller the new words first. sections holds only the parts that change, and in each " +
    "only the fields that change; items is always the whole new list of a part. Write only what the seller told you is true: " +
    "no invented facts, discounts, stock or reviews. Another template keeps all words. product, currency, whatsapp and " +
    "delivery_fee are for a page that is not linked to the store. Another currency keeps the numbers, so ask for the new prices.",
  schema: z
    .object({
      name: z.string().describe("2 to 60 characters, for the seller's lists; the address stays"),
      template: z.enum(pageTemplates),
      theme: z.enum(pageThemes),
      accent: z.string().nullable().describe("Color such as #aa3355, or null for the theme's own"),
      slug: z.string().describe("The last part of the address; changing it breaks links already shared"),
      sections: z.array(sectionChange).min(1).max(sectionTypes.length),
      order: z.array(z.enum(sectionTypes)).describe("Every part of the page in the new order; hero stays first"),
      product: ownFields.product.describe("Only the fields that change"),
      currency: ownFields.currency,
      whatsapp: ownFields.whatsapp.nullable(),
      delivery_fee: ownFields.delivery_fee,
      show_whatsapp: z.boolean().describe("The WhatsApp button on the page"),
      pixels: z
        .object(Object.fromEntries(pixelNames.map((name) => [name, z.string().nullable()])))
        .partial()
        .strict()
        .describe("Advertising and analytics ids given by the seller, never guessed; null removes one"),
    })
    .partial()
    .extend({ page_id: pageId, version })
    .strict()
    .refine((changes) => !(changes.template && changes.order), {
      path: ["order"],
      message: "A new template has its own order. Change the template first, then the order",
    }),
  hints: { idempotentHint: true },
  async run(userId, { page_id, sections, order, product, currency, whatsapp, delivery_fee, pixels, ...changes }) {
    const page = await requirePage(userId, page_id);

    // The changes below are added to what the page has now, so it must be what the agent read.
    if (page.version !== changes.version) {
      return refuse("page_changed");
    }

    if (page.linked && (product || currency || whatsapp !== undefined || delivery_fee !== undefined)) {
      return refuse("page_linked");
    }

    const body = {
      ...renameKeys(changes, toCamelCase),
      ...toOwnInput(page, { product, currency, whatsapp, delivery_fee }),
      ...((sections || order) && { sections: toSections(page.sections, sections ?? [], order) }),
      ...(pixels && { pixels: { ...page.pixels, ...pixels } }),
    };

    return { page: toPageOutput(unwrap(await updatePage(userId, page_id, body))) };
  },
});

export const linkLandingPageTool = defineTool({
  name: "link_landing_page",
  description:
    "Link a landing page to a product of the store (linked: true with product_id): product, price, stock, WhatsApp and " +
    "delivery fee then come live from the store, and the page shows the store's name. linked: false makes it a page of its " +
    "own, with a copy of them and no sign of the store. Ask the seller first when the page is published.",
  schema: z
    .object({
      page_id: pageId,
      version,
      linked: z.boolean(),
      product_id: z.string().max(40).optional().describe("The id in list_products; only with linked: true"),
    })
    .strict()
    .refine((link) => link.linked === (link.product_id !== undefined), {
      path: ["product_id"],
      message: "Send it with linked: true, and leave it out with linked: false",
    }),
  hints: { idempotentHint: true },
  async run(userId, { page_id, product_id, ...link }) {
    const body = { ...link, ...(product_id && { productId: product_id }) };
    return { page: toPageOutput(unwrap(await linkPage(userId, page_id, body))) };
  },
});

export const publishLandingPageTool = defineTool({
  name: "publish_landing_page",
  description:
    "published: true puts a landing page online at its url, only after the seller saw its preview_url and said yes. " +
    "published: false takes it offline and keeps it as a draft; ask the seller first.",
  schema: z
    .object({
      page_id: pageId,
      version,
      published: z.boolean(),
      seller_approved: z.literal(true).optional().describe("Needed to publish: true only if the seller saw this page's preview and agreed"),
    })
    .strict()
    .refine((page) => !page.published || page.seller_approved, {
      path: ["seller_approved"],
      message: "Show the seller the preview_url and publish only after they say yes",
    }),
  hints: { idempotentHint: true },
  async run(userId, { page_id, version, published }) {
    return { page: toPageOutput(unwrap(await updatePage(userId, page_id, { version, published }))) };
  },
});

export const undoLandingPageTool = defineTool({
  name: "undo_landing_page",
  description:
    "Bring back what a landing page showed before its last change. Only that one change can be undone. " +
    "Stock and being online stay as they are. Ask the seller first when the page is published.",
  schema: z.object({ page_id: pageId }).strict(),
  async run(userId, { page_id }) {
    return { page: toPageOutput(unwrap(await undoPage(userId, page_id))) };
  },
});

export const deleteLandingPageTool = defineTool({
  name: "delete_landing_page",
  description:
    "Delete a landing page for good; its orders stay. First suggest taking it offline instead (publish_landing_page, " +
    "published: false). Only after the seller said yes to deleting this page, send its id and its exact name.",
  schema: z
    .object({
      page_id: pageId,
      page_name: z.string().max(200).describe("The exact name in list_landing_pages, to be sure it is the right page"),
    })
    .strict(),
  hints: { destructiveHint: true },
  async run(userId, { page_id, page_name }) {
    const page = await requirePage(userId, page_id);

    if (page.name !== page_name.trim()) {
      return refuse("wrong_page_name");
    }

    unwrap(await deletePage(userId, page_id));
    return { deleted: true, page_id, name: page.name };
  },
});
