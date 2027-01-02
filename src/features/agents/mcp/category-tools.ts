import { z } from "zod";
import { createCategory, deleteCategory, getOwnerCategories, orderCategories, updateCategory } from "../../categories/service";
import type { Category } from "../../categories/types";
import { renameKeys, toCamelCase } from "./convert";
import { refuse, unwrap } from "./failures";
import { defineTool } from "./tool";

const categoryFields = {
  name: z.string().describe("1 to 40 characters, in the store's language"),
  photo_url: z.string().nullable().describe("Public http(s) image address; null shows the photo of its newest product"),
  description: z.string().describe("Customers read it on the category page, up to 600 characters. Only true facts"),
  hidden: z.boolean().describe("true takes the category out of the menu and closes its page; its products stay for sale"),
  seo_title: z.string().describe("Title in search engines, up to 70 characters; empty uses the name"),
  seo_description: z.string().describe("Text under that title, up to 170 characters; empty uses the description"),
  product_ids: z
    .array(z.string().max(40))
    .describe("The whole list of products in this category: products left out lose it, and a product moves here from its old category"),
};

const categoryId = z.string().max(40).describe("From list_categories");

function toCategoryOutput(category: Category) {
  return {
    id: category.id,
    name: category.name,
    path: `/c/${category.slug}`,
    photo_url: category.photoUrl,
    description: category.description,
    hidden: category.hidden,
    seo_title: category.seoTitle,
    seo_description: category.seoDescription,
  };
}

async function readCategories(userId: string) {
  return ((await getOwnerCategories(userId)) ?? refuse("store_not_found")).categories;
}

export const listCategoriesTool = defineTool({
  name: "list_categories",
  description:
    "List the categories of the store in the order customers see them, with the number of products in each and the path of its page. " +
    "These group the products; what the whole store sells is category in get_store.",
  schema: z.object({}).strict(),
  hints: { readOnlyHint: true },
  async run(userId) {
    return { categories: (await readCategories(userId)).map((category) => ({ ...toCategoryOutput(category), product_count: category.productCount })) };
  },
});

export const addCategoryTool = defineTool({
  name: "add_category",
  description:
    "Add a category with a page of its own. Customers see it once it has a visible product: send product_ids, or set category on the " +
    "products with update_products. A good description in the store's language helps search engines find the page.",
  schema: z.object(categoryFields).partial().required({ name: true }).strict(),
  async run(userId, args) {
    return { category: toCategoryOutput(unwrap(await createCategory(userId, renameKeys(args, toCamelCase)))) };
  },
});

export const updateCategoryTool = defineTool({
  name: "update_category",
  description:
    "Change a category: send its id and only what changes. A new name goes to its products too, and the path of its page stays. " +
    "Use hidden: true to hide it.",
  schema: z.object(categoryFields).partial().extend({ category_id: categoryId }).strict(),
  hints: { idempotentHint: true },
  async run(userId, { category_id, ...changes }) {
    return { category: toCategoryOutput(unwrap(await updateCategory(userId, category_id, renameKeys(changes, toCamelCase)))) };
  },
});

export const orderCategoriesTool = defineTool({
  name: "order_categories",
  description: "Change the order in which customers see the categories. Send the id of every category, in the new order.",
  schema: z.object({ category_ids: z.array(categoryId).min(1).max(500) }).strict(),
  hints: { idempotentHint: true },
  async run(userId, { category_ids }) {
    unwrap(await orderCategories(userId, { ids: category_ids }));
    return { categories: (await readCategories(userId)).map(({ id, name }) => ({ id, name })) };
  },
});

export const deleteCategoryTool = defineTool({
  name: "delete_category",
  description:
    "Delete a category for good. Its products stay in the store, without a category. First suggest hiding it instead. Only after the " +
    "seller said yes to deleting this category, send its id and its exact name.",
  schema: z
    .object({ category_id: categoryId, category_name: z.string().max(200).describe("The exact name in list_categories, to be sure it is the right one") })
    .strict(),
  hints: { destructiveHint: true },
  async run(userId, { category_id, category_name }) {
    const category = (await readCategories(userId)).find(({ id }) => id === category_id) ?? refuse("category_not_found");

    if (category.name !== category_name.trim()) {
      return refuse("wrong_category_name");
    }

    unwrap(await deleteCategory(userId, category_id));
    return { deleted: true, category_id, name: category.name };
  },
});
