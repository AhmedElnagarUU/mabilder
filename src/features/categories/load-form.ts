// What the form of a category needs: the category, the products to choose from, and the store's address for the Google preview.
import { getOwnerProducts } from "../products/service";
import { storeUrl } from "../stores/store-url";
import { getOwnerCategories } from "./service";

// id null: a new category. null: the seller has no store.
export async function loadCategoryForm(ownerId: string, id: string | null) {
  const [owned, listed] = await Promise.all([getOwnerProducts(ownerId), getOwnerCategories(ownerId)]);

  if (!owned || !listed) {
    return null;
  }

  return {
    category: listed.categories.find((category) => category.id === id) ?? null,
    products: owned.products.map(({ id: productId, name, photos, category }) => ({ id: productId, name, photo: photos[0], category })),
    store: { name: owned.store.name, url: storeUrl(owned.store.slug) },
  };
}
