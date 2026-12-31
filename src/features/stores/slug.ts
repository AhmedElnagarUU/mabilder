// Arabic names get an address people can read, instead of a random one.
const arabicLetters: Record<string, string> = {
  ا: "a", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh", د: "d", ذ: "z", ر: "r", ز: "z", س: "s", ش: "sh", ص: "s",
  ض: "d", ط: "t", ظ: "z", ع: "a", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", ة: "a", ى: "a",
  و: "o", ي: "i", ء: "", ٱ: "a", پ: "p", چ: "ch", ڤ: "v", گ: "g",
};

function latinLetters(name: string): string {
  return name
    .normalize("NFKD")
    // Accents, Arabic vowel marks and the stretching line.
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670\u0640'’]/g, "")
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    // At the start of a word these two are consonants.
    .replace(/(?<!\p{L})و/gu, "w")
    .replace(/(?<!\p{L})ي/gu, "y")
    .replace(/[\u0621-\u06af]/g, (letter) => arabicLetters[letter] ?? letter);
}

export function toSlugBase(name: string): string {
  return latinLetters(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Letters that toSlugBase would drop, so the address would miss a part of the name.
export function hasOtherScript(name: string): boolean {
  return /(?!\p{Script=Latin})\p{L}/u.test(latinLetters(name));
}
