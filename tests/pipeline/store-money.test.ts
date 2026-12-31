import assert from "node:assert/strict";
import { test } from "node:test";
import { formatMoney, moneyToInput, parseMoney } from "../../src/features/stores/money";

test("OR-1: money is read into whole minor units, with 3 decimals for KWD", () => {
  assert.equal(parseMoney("1,250.50", "EGP"), 125_050);
  assert.equal(parseMoney("١٢٥٠", "SAR"), 125_000);
  assert.equal(parseMoney("٩٫٥", "EGP"), 950);
  assert.equal(parseMoney("1.234", "KWD"), 1234);
  assert.equal(parseMoney("0.07", "USD"), 7);
});

test("PR-2: text that is not a price is refused", () => {
  for (const input of ["", "-5", "abc", "1.234", "1.2.3"]) {
    assert.equal(parseMoney(input, "EGP"), null, input);
  }
});

test("OR-7: amounts are shown with their currency and read back unchanged", () => {
  assert.match(formatMoney(125_050, "EGP", "en"), /EGP.*1,250\.50/);
  assert.match(formatMoney(25_000, "EGP", "en"), /EGP.*250$/);
  assert.match(formatMoney(1500, "KWD", "en"), /KWD.*1\.500/);
  assert.match(formatMoney(25_000, "EGP", "ar"), /250/);
  assert.equal(moneyToInput(125_050, "EGP"), "1250.50");
  assert.equal(parseMoney(moneyToInput(1500, "KWD"), "KWD"), 1500);
});
