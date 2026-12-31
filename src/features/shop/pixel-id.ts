// Reads what an owner pasted: an id, or a whole snippet that holds exactly one. Pure.
import { pixelPatterns, type PixelName } from "../stores/marketing";

// Where an id shows inside a pasted snippet. The first group is the id.
const inSnippet: Record<PixelName, RegExp> = {
  meta: /(?<![\w-])(\d{15,16})(?![\w-])/g,
  tiktok: /(?<![\w-])((?=[A-Z]*\d)[A-Z0-9]{20})(?![\w-])/g,
  snapchat: /(?<![\w-])([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?![\w-])/gi,
  ga4: /(?<![\w-])(G-[A-Z0-9]{6,12})(?![\w-])/g,
  // Ordinary words look like Clarity ids, so only the places the snippet puts it count.
  clarity: /(?:clarity\.ms\/tag\/|["']script["']\s*,\s*["'])([a-z0-9]{8,12})(?![a-z0-9])/g,
};

// null: the field is empty. undefined: there is no single valid id in the text.
export function readPixelId(name: PixelName, input: string): string | null | undefined {
  const text = input.trim();

  if (!text) {
    return null;
  }

  if (pixelPatterns[name].test(text)) {
    return text;
  }

  const found = new Set([...text.matchAll(inSnippet[name])].map((match) => match[1]));
  return found.size === 1 ? [...found][0] : undefined;
}

// Google shows the verification code inside a meta tag, which owners often copy whole.
export function readVerification(input: string): string | null {
  const text = input.trim();
  const tag = /content\s*=\s*["']([^"']*)["']/.exec(text);

  return (tag ? tag[1] : text) || null;
}
