// The parts of the home page while the seller edits them: some fields may be empty for a moment.
import { designSectionSchema, type DesignSection } from "../stores/design";
import type { Starters } from "./starters";

// An empty optional field is left out, and an empty line is not an item.
function withoutBlanks(section: DesignSection): object {
  const filled = Object.fromEntries(
    Object.entries(section).filter(([, value]) => typeof value !== "string" || value.trim() !== ""),
  );

  switch (section.type) {
    case "ticker":
      return { ...filled, items: section.items.filter((item) => item.trim()) };
    case "questions":
      return { ...filled, items: section.items.filter((item) => item.question.trim() || item.answer.trim()) };
    default:
      return filled;
  }
}

export function finishedSection(section: DesignSection): DesignSection | null {
  const parsed = designSectionSchema.safeParse(withoutBlanks(section));
  return parsed.success ? parsed.data : null;
}

// What the preview shows: the ready words stand in for a field the seller has just emptied.
export function shownSection(section: DesignSection, starters: Starters): DesignSection {
  const starter = starters[section.type];
  const items = section.type === "questions" ? { items: section.items.filter((item) => item.question.trim() && item.answer.trim()) } : {};
  const hidden = "hidden" in section && section.hidden ? { hidden: true } : {};
  const shown = finishedSection(section) ?? finishedSection({ ...starter, ...withoutBlanks({ ...section, ...items } as DesignSection) } as DesignSection);

  return shown ?? ({ ...starter, ...hidden } as DesignSection);
}

export type SectionProblem = "unfinished" | "example_offer";

// An offer is a promise to customers, so the ready words of one may not go live.
export function sectionProblem(section: DesignSection, starters: Starters): SectionProblem | null {
  if ("hidden" in section && section.hidden) {
    return null;
  }

  if (!finishedSection(section)) {
    return "unfinished";
  }

  if (section.type !== "banner") {
    return null;
  }

  const { title, text } = starters.banner ?? {};
  return section.title.trim() === title || section.text?.trim() === text ? "example_offer" : null;
}

export function moveItem<Item>(items: Item[], from: number, to: number): Item[] {
  if (to < 0 || to >= items.length) {
    return items;
  }

  const moved = [...items];
  moved.splice(to, 0, ...moved.splice(from, 1));
  return moved;
}
