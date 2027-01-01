// Turns what an owner types into a database filter.
import type { OrderSearch } from "./types";

const MIN_PHONE_DIGITS = 4;

function contains(text: string) {
  return { $regex: text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
}

function toDigits(text: string): string {
  return text.replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))).replace(/[\s().+-]/g, "");
}

function textFilters(text: string): Record<string, unknown>[] {
  const digits = toDigits(text.replace(/^#/, ""));
  const filters: Record<string, unknown>[] = [{ "customer.name": contains(text) }];

  if (/^\d{1,9}$/.test(digits)) {
    filters.push({ number: Number(digits) });
  }

  // Phones are saved with the country code, so the zeros in front are left out.
  const phone = digits.replace(/^0+/, "");

  if (/^\d+$/.test(phone) && phone.length >= MIN_PHONE_DIGITS) {
    filters.push({ "customer.phone": contains(phone) });
  }

  return filters;
}

export function toOrderFilter({ status, text }: OrderSearch): Record<string, unknown> {
  const words = text?.trim();
  return { ...(status && { status }), ...(words && { $or: textFilters(words) }) };
}
