import { z } from "zod";
import {
  createProduct,
  deleteProduct,
  getOwnerProduct,
  getOwnerProducts,
  updateProduct,
} from "../../products/service";
import { MAX_PRODUCT_PHOTOS, type Product } from "../../products/types";
import { getOwnerStore } from "../../stores/service";
import type { StoreCurrency } from "../../stores/types";
import { renameKeys, toCamelCase, toMoney } from "./convert";
import { refuse, unwrap } from "./failures";
import { defineTool, readPrice } from "./tool";

const productFields = {
  name: z.string().describe("1 to 120 characters"),
  description: z.string().describe("Only facts given by the seller"),
  price: z.number().describe("Normal money of the store currency, for example 250.5"),
  old_price: z.number().nullable().describe("A real earlier price, higher than price; null for none"),
  stock: z.number().int().describe("How many are available"),
  sizes: z.array(z.string()).describe("Up to 15 sizes; empty when the product has none"),
  category: z.string(),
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

// An update replaces the whole product, so it starts from what is saved now.
function toStoredInput({ name, description, price, oldPrice, stock, sizes, category, photos, active, seoTitle, seoDescription }: Product) {
  return { name, description, price, oldPrice, stock, sizes, category, photos, active, seoTitle, seoDescription };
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

export const addProductTool = defineTool({
  name: "add_product",
  description:
    "Add a product. It needs at least one public photo address; use get_photo_upload_link when the seller has " +
    "only a file. Never invent a price, stock or old price.",
  schema: z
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
    .strict(),
  async run(userId, args) {
    const { currency } = await requireStore(userId);
    const product = unwrap(await createProduct(userId, toProductInput(args, currency)));

    return { currency, product: toProductOutput(product, currency) };
  },
});

export const updateProductTool = defineTool({
  name: "update_product",
  description:
    "Change a product: send its id and only the fields that change. stock is the new total number. " +
    "Use active: false to hide a product.",
  schema: z
    .object(productFields)
    .partial()
    .extend({ product_id: z.string().max(40) })
    .strict(),
  hints: { idempotentHint: true },
  async run(userId, { product_id, ...changes }) {
    const { currency } = await requireStore(userId);
    const current = (await getOwnerProduct(userId, product_id)) ?? refuse("product_not_found");
    const body = { ...toStoredInput(current), ...toProductInput(changes, currency), stockBefore: current.stock };
    const product = unwrap(await updateProduct(userId, current.id, body));

    return { currency, product: toProductOutput(product, currency) };
  },
});

export const deleteProductTool = defineTool({
  name: "delete_product",
  description:
    "Delete a product for good. Ask the seller first, and suggest hiding it instead (update_product, active: false).",
  schema: z.object({ product_id: z.string().max(40) }).strict(),
  hints: { destructiveHint: true },
  async run(userId, { product_id }) {
    unwrap(await deleteProduct(userId, product_id));
    return { deleted: true, product_id };
  },
});
