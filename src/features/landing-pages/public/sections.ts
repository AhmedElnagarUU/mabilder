// Which parts of a page customers see.
import type { PageSection, PageSectionType, PublicPage } from "../types";

export type SectionOf<Type extends PageSectionType> = Extract<PageSection, { type: Type }>;

export function findSection<Type extends PageSectionType>(page: PublicPage, type: Type): SectionOf<Type> | undefined {
  return page.sections.find((section): section is SectionOf<Type> => section.type === type);
}

// The first photo is in the first screen.
export function galleryPhotos(page: PublicPage): string[] {
  return page.product.photos.slice(1);
}

export function isSectionHidden(section: PageSection): boolean {
  return "hidden" in section && section.hidden;
}

export function isSectionEmpty(section: PageSection, page: PublicPage): boolean {
  switch (section.type) {
    case "hero":
    case "order":
      return false;
    case "gallery":
      return galleryPhotos(page).length === 0;
    case "story":
      return section.text === "";
    default:
      return section.items.length === 0;
  }
}
