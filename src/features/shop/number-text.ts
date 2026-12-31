// Helpers for number boxes. The text may hold Western or Arabic digits.
const zero = /^[0٠]+(?:[.,٫][0٠]*)?$/;

// "05" becomes "5"; "0" and "0.5" stay.
export function dropLeadingZeros(text: string): string {
  return text.replace(/^[0٠]+(?=[0-9٠-٩])/, "");
}

export function isZero(text: string): boolean {
  return zero.test(text.trim());
}
