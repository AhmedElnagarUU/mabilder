// Typed words and names are compared without what people leave out: capitals, Arabic marks, and the forms of one letter.
function simple(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

export function hasWords(name: string, typed: string): boolean {
  return simple(name).includes(simple(typed));
}
