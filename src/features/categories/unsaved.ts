// A product holds the name of its category. A name that has no saved category yet is one too, with nothing but its name:
// older products, and products an AI agent adds, need no extra step.
import { freeSlug } from "../../shared/slug";
import type { CategoryInput } from "./types";

export type NewCategory = CategoryInput & { slug: string };

export function emptyCategory(name: string): CategoryInput {
  return { name, photoUrl: null, description: "", hidden: false, seoTitle: "", seoDescription: "" };
}

// names: of the products, in the order they are shown. The same names always get the same addresses.
export function unsavedCategories(saved: { name: string; slug: string }[], names: string[]): NewCategory[] {
  const known = new Set(saved.map(({ name }) => name));
  const slugs = new Set(saved.map(({ slug }) => slug));
  const found: NewCategory[] = [];

  for (const name of names) {
    if (name && !known.has(name)) {
      const slug = freeSlug(name, slugs);
      known.add(name);
      slugs.add(slug);
      found.push({ ...emptyCategory(name), slug });
    }
  }

  return found;
}
