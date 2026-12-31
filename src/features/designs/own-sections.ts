// Sections as the seller types them: they may be unfinished until every needed field is filled in.
import { designSectionSchema, type DesignSection } from "../stores/design";

export type SectionType = DesignSection["type"];

export function newSection(type: SectionType, firstProductId = ""): DesignSection {
  switch (type) {
    case "products":
    case "categories":
      return { type };
    case "featured":
      return { type, productId: firstProductId };
    case "story":
      return { type, title: "", text: "" };
    case "banner":
      return { type, title: "", photoUrl: "" };
    case "gallery":
      return { type, photoUrls: [] };
    case "statement":
      return { type, text: "" };
    case "ticker":
      return { type, items: [] };
    case "questions":
      return { type, title: "", items: [{ question: "", answer: "" }] };
  }
}

// An empty optional field is left out, and an empty line is not an item.
function withoutBlanks(section: DesignSection): object {
  const filled = Object.fromEntries(
    Object.entries(section).filter(([, value]) => typeof value !== "string" || value.trim() !== ""),
  );

  return section.type === "ticker" ? { ...filled, items: section.items.filter((item) => item.trim()) } : filled;
}

export function finishedSection(section: DesignSection): DesignSection | null {
  const parsed = designSectionSchema.safeParse(withoutBlanks(section));
  return parsed.success ? parsed.data : null;
}

export function moveItem<Item>(items: Item[], from: number, to: number): Item[] {
  if (to < 0 || to >= items.length) {
    return items;
  }

  const moved = [...items];
  moved.splice(to, 0, ...moved.splice(from, 1));
  return moved;
}
