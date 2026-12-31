import { moneyToInput, parseMoney } from "../../stores/money";
import type { StoreCurrency } from "../../stores/types";

// Exponent form and too many decimals are refused by parseMoney.
export function toMinorUnits(value: number, currency: StoreCurrency): number | null {
  return parseMoney(String(value), currency);
}

export function toMoney(amount: number, currency: StoreCurrency): number {
  return Number(moneyToInput(amount, currency));
}

export function toSnakeCase(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

export function toCamelCase(name: string): string {
  return name.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
}

export function renameKeys(
  value: Record<string, unknown>,
  rename: (name: string) => string,
): Record<string, unknown> {
  return Object.fromEntries(Object.entries(value).map(([name, field]) => [rename(name), field]));
}
