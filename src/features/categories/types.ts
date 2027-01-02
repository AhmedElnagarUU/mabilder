import { z } from "zod";
import { isSafeImageUrl } from "../../shared/html";

export const MAX_CATEGORIES = 60;
// The same length as the category of a product, which holds this name.
export const MAX_CATEGORY_NAME = 40;

const fields = {
  name: z.string().trim().min(1).max(MAX_CATEGORY_NAME),
  // null: the photo of its newest product.
  photoUrl: z.string().trim().max(2000).refine(isSafeImageUrl, "Use an http(s) image URL.").nullable(),
  description: z.string().trim().max(600),
  hidden: z.boolean(),
  // Empty means: search engines get the name and the description.
  seoTitle: z.string().trim().max(70),
  seoDescription: z.string().trim().max(170),
};

// The products that are in the category from now on. Without it they stay as they are.
const productIds = z.array(z.string().max(40)).max(2000).optional();

export const createCategorySchema = z
  .object({
    ...fields,
    photoUrl: fields.photoUrl.default(null),
    description: fields.description.default(""),
    hidden: fields.hidden.default(false),
    seoTitle: fields.seoTitle.default(""),
    seoDescription: fields.seoDescription.default(""),
    productIds,
  })
  .strict();

export const updateCategorySchema = z.object({ ...fields, productIds }).partial().strict();
// Every category of the store, in its new order.
export const categoryOrderSchema = z.object({ ids: z.array(z.string().max(40)).max(500) }).strict();

export type CategoryInput = Omit<z.infer<typeof createCategorySchema>, "productIds">;
export type CategoryChanges = Omit<z.infer<typeof updateCategorySchema>, "productIds">;

// The slug is its address, /c/<slug>. It stays when the name changes, so links keep working.
export type Category = CategoryInput & { id: string; slug: string };

// What the seller sees: productCount has hidden products too.
export type ListedCategory = Category & { productCount: number; productPhoto: string | null };
