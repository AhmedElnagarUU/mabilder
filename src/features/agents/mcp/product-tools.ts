import { z } from "zod";
import {
  createProduct,
  deleteProduct,
  getOwnerProduct,
  getOwnerProducts,
  updateProduct,
} from "../../products/service";
import { MAX_PRODUCT_PHOTOS, toStoredInput, type Product } from "../../products/types";
import { getOwnerStore } from "../../stores/service";
import type { StoreCurrency } from "../../stores/types";
import { renameKeys, toCamelCase, toMoney } from "./convert";
import { refuse, unwrap } from "./failures";
import { defineTool, readPrice, ToolRefusal } from "./tool";

const MAX_AT_ONCE = 50;

const productFields = {
  name: z.string().describe("1 to 120 characters"),
  description: z.string().describe("Only facts given by the seller"),
  price: z.number().describe("Normal money of the store currency, for example 250.5"),
  old_price: z.number().nullable().describe("A real earlier price, higher than price; null for none"),
  stock: z.number().int().describe("How many are available"),
  sizes: z.array(z.string()).describe("Up to 15 sizes; empty when the product has none"),
  category: z.string().describe("The name of a category in list_categories; a new name makes a new category, and empty means none"),
  photos: z
    .array(z.string())
    .min(1)
    .max(MAX_PRODUCT_PHOTOS)
    .describe("Public http(s) image addresses, the first is the main photo"),
  active: z.boolean().describe("false hides the product from customers"),
  seo_title: z.string().describe("Title in search engines, up to 60 characters, only true facts, in the store's language; empty uses the name"),
  seo_description: z
    .string()
    .describe("Text under that title, up to 170 characters, only true facts, in the store's language; empty uses the description"),
};

type Changes = Partial<z.output<z.ZodObject<typeof productFields>>>;

function toProductOutput(product: Product, currency: StoreCurrency) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    price: toMoney(product.price, currency),
    old_price: product.oldPrice === null ? null : toMoney(product.oldPrice, currency),
    stock: product.stock,
    sizes: product.sizes,
    category: product.category,
    photos: product.photos,
    active: product.active,
    seo_title: product.seoTitle,
    seo_description: product.seoDescription,
  };
}

// The service takes camelCase fields and prices in minor units.
function toProductInput({ price, old_price, ...fields }: Changes, currency: StoreCurrency) {
  const input = renameKeys(fields, toCamelCase);

  if (price !== undefined) {
    input.price = readPrice(price, currency, "price");
  }

  if (old_price !== undefined) {
    input.oldPrice = old_price === null ? null : readPrice(old_price, currency, "old_price");
  }

  return input;
}

async function requireStore(userId: string) {
  return (await getOwnerStore(userId)) ?? refuse("store_not_found");
}

export const listProductsTool = defineTool({
  name: "list_products",
  description: "List all products with their id, price in normal money, and stock.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run(userId) {
    const owned = (await getOwnerProducts(userId)) ?? refuse("store_not_found");
    const { currency } = owned.store;

    return { currency, products: owned.products.map((product) => toProductOutput(product, currency)) };
  },
});

const newProductSchema = z
  .object(productFields)
  .partial({
    description: true,
    old_price: true,
    sizes: true,
    category: true,
    active: true,
    seo_title: true,
    seo_description: true,
  })
  .strict();

const productChangeSchema = z
  .object(productFields)
  .partial()
  .extend({ product_id: z.string().max(40) })
  .strict();

async function addOne(userId: string, args: z.output<typeof newProductSchema>, currency: StoreCurrency) {
  return toProductOutput(unwrap(await createProduct(userId, toProductInput(args, currency))), currency);
}

async function changeOne(userId: string, args: z.output<typeof productChangeSchema>, currency: StoreCurrency) {
  const { product_id, ...changes } = args;
  const current = (await getOwnerProduct(userId, product_id)) ?? refuse("product_not_found");
  const body = { ...toStoredInput(current), ...toProductInput(changes, currency), stockBefore: current.stock };

  return toProductOutput(unwrap(await updateProduct(userId, current.id, body)), currency);
}

type Failed = { position: number; name_or_id: string; reason: string };

// One bad product does not stop the others. An ended trial or a broken database stops all of them.
async function doEach<Item, Done>(items: Item[], label: (item: Item) => string, run: (item: Item) => Promise<Done>) {
  const done: Done[] = [];
  const failed: Failed[] = [];

  for (const [index, item] of items.entries()) {
    try {
      done.push(await run(item));
    } catch (error) {
      if (!(error instanceof ToolRefusal)) {
        throw error;
      }

      failed.push({ position: index + 1, name_or_id: label(item), reason: error.message });
    }
  }

  return { done, failed };
}

export const addProductTool = defineTool({
  name: "add_product",
  description:
    "Add a product. It needs at least one public photo address; use save_photos_from_links for photos on other " +
    "websites, and get_photo_upload_link when the seller has only a file. Never invent a price, stock or old price.",
  schema: newProductSchema,
  async run(userId, args) {
    const { currency } = await requireStore(userId);
    return { currency, product: await addOne(userId, args, currency) };
  },
});

export const addProductsTool = defineTool({
  name: "add_products",
  description:
    `Add up to ${MAX_AT_ONCE} products in one step. The rules of add_product apply to each. The answer lists what was ` +
    "added and what failed with the reason: correct and send only the failed ones again, or the others are added twice.",
  schema: z.object({ products: z.array(newProductSchema).min(1).max(MAX_AT_ONCE) }).strict(),
  async run(userId, { products }) {
    const { currency } = await requireStore(userId);
    const { done, failed } = await doEach(products, ({ name }) => name, (product) => addOne(userId, product, currency));

    return { currency, added: done.map(({ id, name, price, stock }) => ({ id, name, price, stock })), failed };
  },
});

export const updateProductTool = defineTool({
  name: "update_product",
  description:
    "Change a product: send its id and only the fields that change. stock is the new total number. " +
    "Use active: false to hide a product.",
  schema: productChangeSchema,
  hints: { idempotentHint: true },
  async run(userId, args) {
    const { currency } = await requireStore(userId);
    return { currency, product: await changeOne(userId, args, currency) };
  },
});

export const updateProductsTool = defineTool({
  name: "update_products",
  description:
    `Change up to ${MAX_AT_ONCE} products in one step, for example their prices, stock or category. For each, send its id and ` +
    "only the fields that change. Show the seller the list of changes first. The answer lists what failed and why.",
  schema: z.object({ products: z.array(productChangeSchema).min(1).max(MAX_AT_ONCE) }).strict(),
  hints: { idempotentHint: true },
  async run(userId, { products }) {
    const { currency } = await requireStore(userId);
    const { done, failed } = await doEach(products, ({ product_id }) => product_id, (change) => changeOne(userId, change, currency));

    return {
      currency,
      changed: done.map(({ id, name, price, old_price, stock, active }) => ({ id, name, price, old_price, stock, active })),
      failed,
    };
  },
});

export const deleteProductTool = defineTool({
  name: "delete_product",
  description:
    "Delete a product for good. First suggest hiding it instead (update_product, active: false). Only after the " +
    "seller said yes to deleting this product, send its id and its exact name.",
  schema: z
    .object({
      product_id: z.string().max(40),
      product_name: z.string().max(200).describe("The exact name in list_products, to be sure it is the right product"),
    })
    .strict(),
  hints: { destructiveHint: true },
  async run(userId, { product_id, product_name }) {
    const product = (await getOwnerProduct(userId, product_id)) ?? refuse("product_not_found");

    if (product.name !== product_name.trim()) {
      return refuse("wrong_product_name");
    }

    unwrap(await deleteProduct(userId, product_id));
    return { deleted: true, product_id, name: product.name };
  },
});
