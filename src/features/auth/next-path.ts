export const DEFAULT_NEXT_PATH = "/dashboard";

// Browsers drop tabs and newlines and read a backslash as "/", so "/\t/host" would become "//host".
const UNSAFE_CHARACTERS = /[\u0000-\u001f\\]/;

// Only same-site, locale-less paths ("/dashboard"), never "//host" or full URLs.
export function safeNextPath(value: unknown): string {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    UNSAFE_CHARACTERS.test(value)
  ) {
    return DEFAULT_NEXT_PATH;
  }

  return value;
}
