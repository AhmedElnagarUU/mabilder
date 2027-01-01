import assert from "node:assert/strict";
import { test } from "node:test";
import { parseWork, startWork } from "../../src/features/designs/components/customize/browser-work";
import type { OwnContent } from "../../src/features/designs/types";
import { readyEnding } from "../../src/features/stores/ending";
import { readyDesigns } from "../../src/features/stores/ready-designs";

const starters = { products: { type: "products" }, statement: { type: "statement", text: "Ready words" } } as const;
const current: OwnContent = {
  design: { ...readyDesigns.linen.design, name: "Mine", sections: [{ type: "statement", text: "Hello" }, { type: "products" }] },
  headline: "Now", tagline: "", coverUrl: null, logo: null, ending: readyEnding,
};
const work = { ...current, headline: "My work" };

test("work comes back from the browser as it was left, also with an empty field", () => {
  const empty: OwnContent = { ...work, design: { ...work.design, sections: [{ type: "statement", text: "" }, { type: "products" }] } };

  for (const content of [work, empty, null]) {
    assert.deepEqual(parseWork(JSON.stringify({ startedFrom: "a", content }), starters), { startedFrom: "a", content });
  }
});

test("a copy that cannot be used is left out instead of breaking the page", () => {
  const broken = { ...work, design: { ...work.design, sections: [{ type: "gone" }] } };

  for (const raw of [null, "", "x", "null", "{}", JSON.stringify({ startedFrom: "a", content: {} }), JSON.stringify({ startedFrom: "a", content: broken })]) {
    assert.equal(parseWork(raw, starters), null, String(raw));
  }
});

test("the page starts from the work, asks when the store got another look, and uses the copy of the server once", () => {
  const start = { current, startedFrom: "a", unfinished: null };
  assert.deepEqual(startWork(null, start), { state: "fresh", content: current });
  assert.deepEqual(startWork({ startedFrom: "a", content: work }, start), { state: "resumed", content: work });
  assert.deepEqual(startWork({ startedFrom: "b", content: work }, start), { state: "other_look", content: work });
  assert.deepEqual(startWork(null, { ...start, unfinished: work }), { state: "resumed", content: work });
  assert.deepEqual(startWork({ startedFrom: "a", content: null }, { ...start, unfinished: work }), { state: "fresh", content: current });
});
