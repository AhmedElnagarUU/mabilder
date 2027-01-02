import { z } from "zod";
import { changeStorePage, createStorePage, deleteStorePage, getOwnerPages, type StorePageResult } from "../../store-pages/service";
import { MAX_COLUMNS, MAX_QUESTIONS, MAX_ROWS, type ListedPage, type StorePage } from "../../store-pages/types";
import { renameKeys, toCamelCase } from "./convert";
import { refuse, unwrap } from "./failures";
import { defineTool } from "./tool";

const pageFields = {
  title: z.string().describe("1 to 60 characters, in the store's language"),
  photo_url: z.string().nullable().describe("Public http(s) image address, or null for none"),
  text: z.string().describe("Up to 4000 characters of plain text; a new line starts a new line. Only what the seller told you is true"),
  returns: z.string().describe("Only for the page delivery: what the seller does when something is wrong. Empty shows nothing"),
  button: z
    .object({
      label: z.string().describe("Up to 40 characters"),
      opens: z.string().describe("products, whatsapp, or c/ and the name in the path of a category; empty for no button"),
    })
    .strict(),
  questions: z
    .array(z.object({ question: z.string(), answer: z.string() }).strict())
    .max(MAX_QUESTIONS)
    .describe("The whole list, in order"),
  table: z
    .array(z.array(z.string()).max(MAX_COLUMNS))
    .max(MAX_ROWS)
    .describe("Rows of cells, such as a size guide. The first row names the columns, and every row has the same number of cells. Empty for no table"),
  in_menu: z.boolean(),
  in_footer: z.boolean().describe("A link at the bottom of every page"),
  seo_title: z.string().describe("Up to 70 characters; empty uses the title"),
  seo_description: z.string().describe("Up to 170 characters; empty uses the text"),
};

const pagePath = z.string().max(200).describe("The path in list_store_pages, such as /about");
const toSlug = (path: string) => path.replace(/^\//, "");

function toPageOutput(page: StorePage) {
  return {
    path: `/${page.slug}`,
    title: page.title,
    shown: page.shown,
    photo_url: page.photoUrl,
    text: page.text,
    ...(page.slug === "delivery" && { returns: page.returns }),
    button: page.button,
    questions: page.questions,
    table: page.table,
    in_menu: page.inMenu,
    in_footer: page.inFooter,
    seo_title: page.seoTitle,
    seo_description: page.seoDescription,
  };
}

// The same codes name landing pages too, which have sentences of their own.
function unwrapPage<Value>(result: StorePageResult<Value>): Value {
  if (!result.ok && result.code === "page_not_found") {
    return refuse("store_page_not_found");
  }

  if (!result.ok && result.code === "page_limit") {
    return refuse("store_page_limit");
  }

  return unwrap(result as Exclude<StorePageResult<Value>, { code: "page_not_found" | "page_limit" }>);
}

async function readPages(userId: string): Promise<ListedPage[]> {
  return ((await getOwnerPages(userId)) ?? refuse("store_not_found")).pages;
}

export const listStorePagesTool = defineTool({
  name: "list_store_pages",
  description:
    "Read the pages with words of the store: about, contact, delivery and questions, which every store has, and the seller's own pages. " +
    "shown says whether customers can open a page. The home page, all products and the category pages are always there and not in this list. " +
    "The page contact also shows the WhatsApp number and the address, hours and Instagram of update_page_end; delivery also shows the prices of update_store.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run(userId) {
    return { pages: (await readPages(userId)).map((page) => ({ ...toPageOutput(page), ready: page.ready !== null })) };
  },
});

export const addStorePageTool = defineTool({
  name: "add_store_page",
  description:
    "Add a page of the seller's own to the store, such as a size guide, return rules or branches. It starts hidden: show the seller the " +
    "words, then turn it on with update_store_page. Never invent sizes, prices, days or promises. This is not a landing page.",
  schema: z.object(pageFields).omit({ returns: true }).partial().required({ title: true }).strict(),
  async run(userId, args) {
    return { page: toPageOutput(unwrapPage(await createStorePage(userId, renameKeys(args, toCamelCase)))) };
  },
});

export const updateStorePageTool = defineTool({
  name: "update_store_page",
  description:
    "Change a page of the store: send its path and only what changes. shown: true opens it to customers and needs the seller's yes to its " +
    "words; shown: false hides it. A change to a page that is already shown is seen at once, so ask the seller first.",
  schema: z
    .object(pageFields)
    .extend({ shown: z.boolean() })
    .partial()
    .extend({
      path: pagePath,
      seller_approved: z.literal(true).optional().describe("Needed with shown: true. true only if the seller read the words of this page and agreed"),
    })
    .strict()
    .refine((page) => !page.shown || page.seller_approved, {
      path: ["seller_approved"],
      message: "Show the seller the words of the page and turn it on only after they say yes",
    }),
  hints: { idempotentHint: true },
  async run(userId, { path, ...args }) {
    const changes = renameKeys(args, toCamelCase);
    delete changes.sellerApproved;

    return { page: toPageOutput(unwrapPage(await changeStorePage(userId, toSlug(path), changes))) };
  },
});

export const deleteStorePageTool = defineTool({
  name: "delete_store_page",
  description:
    "Delete one of the seller's own pages for good. about, contact, delivery and questions can only be hidden. First suggest hiding it " +
    "instead (update_store_page, shown: false). Only after the seller said yes to deleting this page, send its path and its exact title.",
  schema: z.object({ path: pagePath, page_title: z.string().max(200).describe("The exact title in list_store_pages, to be sure it is the right page") }).strict(),
  hints: { destructiveHint: true },
  async run(userId, { path, page_title }) {
    const page = (await readPages(userId)).find(({ slug }) => slug === toSlug(path)) ?? refuse("store_page_not_found");

    if (page.ready) {
      return refuse("ready_page");
    }

    if (page.title !== page_title.trim()) {
      return refuse("wrong_page_title");
    }

    unwrapPage(await deleteStorePage(userId, page.slug));
    return { deleted: true, path: `/${page.slug}`, title: page.title };
  },
});
