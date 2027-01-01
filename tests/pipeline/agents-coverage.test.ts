import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { agentChecks } from "../../scripts/agent-checks";
import { tools } from "../../src/features/agents/mcp/tools";
import ar from "../../src/messages/ar.json";
import en from "../../src/messages/en.json";

// set_logo opens a picture on the internet, which the tests never do. The live check does it.
const ONLY_LIVE = ["set_logo"];

const names = tools.map((tool) => tool.definition.name);

test("AI-10: every tool has an API test in which it works", () => {
  const sources = readdirSync("tests/api").map((file) => readFileSync(`tests/api/${file}`, "utf8")).join("\n");
  const untested = names.filter((name) => !new RegExp(`succeed\\([^,()]+,\\s*"${name}"`).test(sources));

  assert.deepEqual(untested, ONLY_LIVE);
});

test("AI-10: every tool has a check for the live server", () => {
  assert.deepEqual(names.filter((name) => !(name in agentChecks)), []);
});

test("AI-10: every change has a name in the seller's list, in both languages", () => {
  const changes = tools.filter((tool) => !tool.definition.annotations.readOnlyHint).map((tool) => tool.definition.name);

  for (const messages of [en, ar]) {
    assert.deepEqual(changes.filter((name) => !(name in messages.agents.actions.tools)), []);
  }
});
