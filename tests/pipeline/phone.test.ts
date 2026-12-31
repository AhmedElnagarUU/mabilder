import assert from "node:assert/strict";
import { test } from "node:test";
import { normalizePhone } from "../../src/shared/phone";

test("phones are normalised and bad ones are refused", () => {
  assert.equal(normalizePhone("0100 123 4567"), "+201001234567");
  assert.equal(normalizePhone("+20 100 123 4567"), "+201001234567");
  assert.equal(normalizePhone("201001234567"), "+201001234567");
  assert.equal(normalizePhone("+971 50 123 4567"), "+971501234567");
  assert.equal(normalizePhone("0020 100 123 4567"), "+201001234567");

  for (const bad of ["12345", "abcdefghij", "01301234567", "+12", "0100123456789012345"]) {
    assert.equal(normalizePhone(bad), null, bad);
  }
});
