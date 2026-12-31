import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";
import { MAX_MONEY } from "../stores/types";

export const MAX_PRODUCT_PHOTOS = 8;

export const productInputSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    description: z.string().trim().max(3000).default(""),
    price: z.number().int().min(1).max(MAX_MONEY),
    oldPrice: z.number().int().min(1).max(MAX_MONEY).nullable().default(null),
    stock: z.number().int().min(0).max(100_000),
    sizes: z.array(z.string().trim().min(1).max(20)).max(15).default([]),
    category: z.string().trim().max(40).default(""),
    photos: z
      .array(z.string().trim().max(2000).refine(isSafeImageUrl, "Use an http(s) image URL."))
      .min(1)
      .max(MAX_PRODUCT_PHOTOS),
    active: z.boolean().default(true),
    // Empty means: search engines get the product's own name and description.
    seoTitle: z.string().trim().max(70).default(""),
    seoDescription: z.string().trim().max(170).default(""),
  })
  .strict()
  .refine((product) => product.oldPrice === null || product.oldPrice > product.price, {
    path: ["oldPrice"],
    message: "The old price must be higher than the price.",
  })
  .refine((product) => new Set(product.sizes).size === product.sizes.length, {
    path: ["sizes"],
    message: "Each size can be listed once.",
  });

// The stock the owner saw when the form opened. With it, a save changes the stock by the difference,
// so items sold while the form was open are not put back.
export const stockBeforeSchema = z.number().int().min(0).optional();

export type ProductInput = z.infer<typeof productInputSchema>;

export type Product = ProductInput & { id: string; createdAt: string };

// An update replaces the whole product, so a small change starts from what is saved now.
export function toStoredInput(product: Product): ProductInput {
  const { name, description, price, oldPrice, stock, sizes, category, photos, active, seoTitle, seoDescription } = product;
  return { name, description, price, oldPrice, stock, sizes, category, photos, active, seoTitle, seoDescription };
}

// What customers may see: whether it can be bought, never how many are left.
export type PublicProduct = Omit<Product, "stock" | "active" | "createdAt"> & { soldOut: boolean };
