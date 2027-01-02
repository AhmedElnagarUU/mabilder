// The categories as photo links to their pages.
import { useTranslations } from "next-intl";
import type { PublicStore } from "../../../stores/types";
import Link from "next/link";
import { categoryPath, pageHref } from "../../links";
import { designOf } from "../../look";
import { Photo } from "../photo";

export function CategoriesSection({ store, base, title }: { store: PublicStore; base?: string; title?: string }) {
  const t = useTranslations("storefront.sections");
  const { categories } = store;

  if (categories.length === 0) {
    return null;
  }

  const look = designOf(store).categories;

  return (
    <section className="s-wrap s-section x-categories-section">
      <h2 className="s-section-title">{title ?? t("categories")}</h2>
      <ul className={`x-categories x-categories-${look}`}>
        {categories.map(({ name, slug, photoUrl }) => (
          <li key={slug}>
            <Link href={pageHref(store.slug, base, categoryPath(slug))}>
              <Photo
                src={photoUrl}
                alt=""
                width={900}
                height={900}
                sizes={look === "circles" ? "10rem" : "(min-width: 768px) 33vw, 50vw"}
                className="x-categories-photo"
              />
              <span className="x-categories-name">{name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
