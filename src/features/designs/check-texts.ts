// The words a design puts on the page: no worn-out phrases, no claims nobody can check, no shouting.
import type { StoreDesign } from "../stores/design";
import { normalizeText, phraseFinder } from "./text-match";
import type { Issue } from "./types";
import { claimPatterns, claimPhrases, discountPhrases, wornPhrases } from "./words";

export type PageText = { path: string; text: string };

const findWorn = phraseFinder(wornPhrases);
const findClaim = phraseFinder(claimPhrases);
const findDiscount = phraseFinder(discountPhrases);

function sectionTexts(section: StoreDesign["sections"][number], path: string): PageText[] {
  const title = "title" in section && section.title ? [{ path: `${path}.title`, text: section.title }] : [];

  switch (section.type) {
    case "story":
    case "statement":
      return [...title, { path: `${path}.text`, text: section.text }];
    case "banner":
      return section.text ? [...title, { path: `${path}.text`, text: section.text }] : title;
    case "ticker":
      return section.items.map((text, index) => ({ path: `${path}.items.${index}`, text }));
    case "questions":
      return [
        ...title,
        ...section.items.flatMap((item, index) => [
          { path: `${path}.items.${index}.question`, text: item.question },
          { path: `${path}.items.${index}.answer`, text: item.answer },
        ]),
      ];
    default:
      return title;
  }
}

export function pageTexts(design: StoreDesign, headline: string, tagline: string): PageText[] {
  return [
    { path: "headline", text: headline },
    { path: "tagline", text: tagline },
    { path: "design.button", text: design.button ?? "" },
    ...design.sections.flatMap((section, index) => sectionTexts(section, `design.sections.${index}`)),
  ].filter((entry) => entry.text);
}

function claimIn(text: string): string | undefined {
  const normalized = normalizeText(text);
  return findClaim(text) ?? claimPatterns.map((pattern) => pattern.exec(normalized)?.[0].trim()).find(Boolean) ?? /[★⭐]/u.exec(text)?.[0];
}

export function checkWornPhrases(texts: PageText[]): Issue[] {
  return texts.flatMap(({ path, text }) => {
    const phrase = findWorn(text);
    const message = `"${phrase}" is a worn-out phrase. Say something concrete and true about this shop: a material, a place, a person, a way of making.`;

    return phrase ? [{ code: "worn_phrase", path, message }] : [];
  });
}

export function checkClaims(texts: PageText[]): Issue[] {
  return texts.flatMap(({ path, text }) => {
    const claim = claimIn(text);
    const message = `"${claim}" is a claim nobody can check (customer numbers, being first or best, ratings, awards, free returns). Remove it and write only what the seller told you is true.`;

    return claim ? [{ code: "unproven_claim", path, message }] : [];
  });
}

// Only for a shop with no old price on any product.
export function checkDiscounts(texts: PageText[]): Issue[] {
  return texts.flatMap(({ path, text }) => {
    const found = findDiscount(text);
    const message = `"${found}" speaks of a discount, but no product has an old price. Remove it, or first ask the seller for real old prices.`;

    return found ? [{ code: "false_discount", path, message }] : [];
  });
}

export function checkShouting(texts: PageText[]): Issue[] {
  const emoji = texts.filter(({ text }) => /(?![©®™‼⁉])[\p{Extended_Pictographic}\p{Emoji_Presentation}]/u.test(text));
  const marks = texts.flatMap(({ text }) => text.match(/[!！]|‼/gu) ?? []);
  const issues = emoji.map(({ path }) => ({ code: "emoji", path, message: "Remove the emoji. The design does the decorating." }));

  if (marks.length > 1) {
    const message = "There is more than one exclamation mark. Use at most one on the whole page.";
    issues.push({ code: "shouting", path: "design.sections", message });
  }

  return issues;
}
