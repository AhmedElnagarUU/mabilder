import assert from "node:assert/strict";
import { test } from "node:test";
import { toOrderFilter } from "../../src/features/orders/search";

test("a search looks at the number, the name and the phone", () => {
  assert.deepEqual(toOrderFilter({}), {});
  assert.deepEqual(toOrderFilter({ status: "new", text: "  " }), { status: "new" });
  assert.deepEqual(toOrderFilter({ text: "#12" }), { $or: [{ "customer.name": { $regex: "#12", $options: "i" } }, { number: 12 }] });
  assert.deepEqual(toOrderFilter({ text: "٠١٠٠ 123" }).$or, [
    { "customer.name": { $regex: "٠١٠٠ 123", $options: "i" } },
    { number: 100123 },
    { "customer.phone": { $regex: "100123", $options: "i" } },
  ]);
});

test("signs in a search are plain text, never a pattern", () => {
  assert.deepEqual(toOrderFilter({ text: "a.*(b)" }).$or, [{ "customer.name": { $regex: "a\\.\\*\\(b\\)", $options: "i" } }]);
});
