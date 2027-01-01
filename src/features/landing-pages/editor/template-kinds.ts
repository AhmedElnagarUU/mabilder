import type { PageTemplate } from "../types";

export const kinds = ["all", "beauty", "electronics", "fashion", "home", "handmade"] as const;
export type Kind = (typeof kinds)[number];

// Which products each template suits. The quick offer suits them all.
const suits: Record<PageTemplate, Kind[]> = {
  "quick-offer": ["beauty", "electronics", "fashion", "home", "handmade"],
  beauty: ["beauty"],
  gadget: ["electronics"],
  fashion: ["fashion"],
  "home-kitchen": ["home"],
  story: ["handmade", "home", "beauty"],
};

// The templates made for the kind come before the one that suits everything.
export function templatesFor(kind: Kind, templates: readonly PageTemplate[]): PageTemplate[] {
  return kind === "all"
    ? [...templates]
    : templates.filter((template) => suits[template].includes(kind)).sort((first, second) => suits[first].length - suits[second].length);
}
