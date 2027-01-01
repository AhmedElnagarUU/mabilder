import assert from "node:assert/strict";
import { test } from "node:test";
import { applyChange, designChangeSchema, splitNewIssues } from "../../src/features/designs/small-change";
import { storeDesignSchema } from "../../src/features/stores/design";

const design = storeDesignSchema.parse({
  name: "Harbour",
  palette: { background: "#eef1ea", ink: "#14211b", accent: "#2f5d46", soft: "#e2e7dd" },
  ...{ fonts: "clean", header: "classic", hero: "editorial", categories: "tiles", cards: "clean", grid: "lead" },
  ...{ photoRatio: "portrait", corners: "soft", spacing: "normal", photoFit: "whole", sections: [{ type: "products" }] },
});

test("a small change touches only what was sent", () => {
  const change = designChangeSchema.parse({ palette: { accent: "#aa3355" }, corners: "square" });

  assert.deepEqual(applyChange(design, change), {
    ...design,
    palette: { ...design.palette, accent: "#aa3355" },
    corners: "square",
  });
  assert.deepEqual(applyChange(design, designChangeSchema.parse({})), design);
});

test("a problem the look already had is not the fault of the change", () => {
  const issue = (code: string, path: string) => ({ code, path, message: "" });
  const before = [issue("generic_look", "design")];
  const after = [...before, issue("low_contrast", "design.palette.ink"), issue("too_close", "design")];

  assert.deepEqual(splitNewIssues(after, before), { refused: [after[1]], warnings: [after[2]] });
});
