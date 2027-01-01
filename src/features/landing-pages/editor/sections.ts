// The parts of a page while they are being edited: items may still be empty or half-written. Pure.
import { pageSectionSchema, type PageSection, type PageSectionType } from "../types";

type Item = Record<string, string | number>;
export type ListSection = Extract<PageSection, { items: unknown[] }>;
export type ListSectionType = ListSection["type"];

const sectionTypes: PageSectionType[] = ["hero", "benefits", "gallery", "specs", "steps", "story", "reviews", "faq", "order"];

// The words an item cannot be shown without. The first box of each new item is empty.
export const itemFields: Record<ListSectionType, { needed: string[]; optional: string[]; max: number }> = {
  benefits: { needed: ["title"], optional: ["text"], max: 6 },
  specs: { needed: ["label", "value"], optional: [], max: 12 },
  steps: { needed: ["title"], optional: ["text"], max: 5 },
  reviews: { needed: ["name", "text"], optional: [], max: 10 },
  faq: { needed: ["question", "answer"], optional: [], max: 10 },
};

function withItems(section: PageSection, keep: (item: Item, type: ListSectionType) => boolean): PageSection {
  if (!("items" in section)) {
    return section;
  }

  const items = (section.items as Item[]).filter((item) => keep(item, section.type));
  return { ...section, items } as PageSection;
}

function hasWords(item: Item): boolean {
  return Object.values(item).some((value) => typeof value === "string" && value.trim() !== "");
}

function isFinished(item: Item, type: ListSectionType): boolean {
  return itemFields[type].needed.every((field) => String(item[field]).trim() !== "") && item.rating !== 0;
}

// What is saved: items that were added and left empty are dropped.
export function withoutEmptyItems(sections: PageSection[]): PageSection[] {
  return sections.map((section) => withItems(section, hasWords));
}

// What the preview shows: only items that are complete.
export function withFinishedItems(sections: PageSection[]): PageSection[] {
  return sections.map((section) => withItems(section, isFinished));
}

// A rating of 0 means: not chosen yet. The seller always picks it.
export function emptyItem(type: ListSectionType): Item {
  const { needed, optional } = itemFields[type];
  const words = Object.fromEntries([...needed, ...optional].map((field) => [field, ""]));

  return type === "reviews" ? { ...words, rating: 0 } : words;
}

// The first part stays first.
export function canMove(sections: PageSection[], index: number, step: -1 | 1): boolean {
  const target = index + step;
  return index > 0 && target > 0 && target < sections.length;
}

export function moveSection(sections: PageSection[], index: number, step: -1 | 1): PageSection[] {
  if (!canMove(sections, index, step)) {
    return sections;
  }

  const next = [...sections];
  [next[index], next[index + step]] = [next[index + step], next[index]];
  return next;
}

export function absentTypes(sections: PageSection[]): PageSectionType[] {
  return sectionTypes.filter((type) => !sections.some((section) => section.type === type));
}

// A new part comes just before the order form.
export function addSection(sections: PageSection[], type: PageSectionType): PageSection[] {
  const order = sections.findIndex((section) => section.type === "order");
  const index = order < 0 ? sections.length : order;

  return [...sections.slice(0, index), pageSectionSchema.parse({ type }), ...sections.slice(index)];
}

export function patchSection(sections: PageSection[], type: PageSectionType, changes: object): PageSection[] {
  return sections.map((section) => (section.type === type ? ({ ...section, ...changes } as PageSection) : section));
}
