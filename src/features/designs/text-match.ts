// Finds whole phrases in a text, in English and Arabic.

// Lower case, no Arabic vowel marks or stretching, one alef, and one space between words.
export function normalizeText(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\p{Mn}\u0640]/gu, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/[^\p{L}\p{N}#%]+/gu, " ")
    .trim();
}

function escapePattern(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// "% off" follows its number directly. Arabic "and", "with" and "for" are written onto the next word.
function phrasePattern(phrase: string): RegExp {
  const normalized = normalizeText(phrase);
  const arabic = /\p{Script=Arabic}/u.test(normalized);
  const start = normalized.startsWith("%") ? "" : arabic ? "(?<![\\p{L}\\p{N}])[وف]?[بل]?" : "(?<![\\p{L}\\p{N}])";

  return new RegExp(`${start}${escapePattern(normalized)}(?![\\p{L}\\p{N}])`, "u");
}

export function phraseFinder(phrases: string[]): (text: string) => string | undefined {
  const patterns = phrases.map((phrase) => [phrase, phrasePattern(phrase)] as const);

  return (text) => {
    const normalized = normalizeText(text);
    return patterns.find(([, pattern]) => pattern.test(normalized))?.[0];
  };
}
