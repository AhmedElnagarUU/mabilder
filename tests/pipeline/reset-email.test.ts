import assert from "node:assert/strict";
import { test } from "node:test";
import { resetLocale } from "../../src/features/auth/reset-email";
import { renderResetEmail } from "../../src/features/notifications/templates";

test("the reset email uses the language of the page it was asked from", () => {
  const link = (page: string) => `https://bochke.example/api/auth/reset-password/abc?callbackURL=${encodeURIComponent(page)}`;

  assert.equal(resetLocale(link("/ar/reset-password")), "ar");
  assert.equal(resetLocale(link("/en/reset-password")), "en");
  assert.equal(resetLocale(link("")), "en");
});

test("the reset email holds the link in both of its forms", () => {
  const email = renderResetEmail("ar", "https://bochke.example/ar/reset-password?token=abc");

  assert.match(email.text, /reset-password\?token=abc$/);
  assert.match(email.html, /dir="rtl".*href="https:\/\/bochke\.example\/ar\/reset-password\?token=abc"/);
});
