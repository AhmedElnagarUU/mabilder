import type { StoreCurrency, StoreLocale } from "./types";

// Minor units per currency: the Kuwaiti dinar has 1000 fils, the others have 100.
const decimals: Record<StoreCurrency, number> = { EGP: 2, SAR: 2, AED: 2, KWD: 3, USD: 2 };

export function formatMoney(amount: number, currency: StoreCurrency, locale: StoreLocale): string {
  const digits = decimals[currency];
  const value = amount / 10 ** digits;

  return new Intl.NumberFormat(locale === "ar" ? "ar-EG-u-nu-latn" : "en-US", {
    style: "currency",
    currency,
    currencyDisplay: locale === "ar" ? "symbol" : "code",
    minimumFractionDigits: Number.isInteger(value) ? 0 : digits,
    maximumFractionDigits: digits,
  }).format(value);
}

// Reads what an owner types ("1,250.50", "١٢٥٠") into minor units. Returns null when it is not a price.
export function parseMoney(input: string, currency: StoreCurrency): number | null {
  const digits = decimals[currency];
  const normalized = input
    .trim()
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/٫/g, ".")
    .replace(/[,٬\s]/g, "");
  const match = /^(\d{1,9})(?:\.(\d+))?$/.exec(normalized);

  if (!match || (match[2]?.length ?? 0) > digits) {
    return null;
  }

  return Number(match[1]) * 10 ** digits + Number((match[2] ?? "").padEnd(digits, "0") || 0);
}

export function moneyToInput(amount: number, currency: StoreCurrency): string {
  const value = amount / 10 ** decimals[currency];
  return Number.isInteger(value) ? String(value) : value.toFixed(decimals[currency]);
}
