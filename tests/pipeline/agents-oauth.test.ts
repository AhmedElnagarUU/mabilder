import assert from "node:assert/strict";
import { test } from "node:test";
import {
  addToRedirectUri,
  isAllowedRedirectUri,
  matchesRegisteredUri,
  returnHost,
} from "../../src/features/agents/oauth/redirect-uri";
import { hashSecret } from "../../src/features/agents/oauth/secrets";
import { readLimitedText } from "../../src/features/agents/read-body";
import { registerClientSchema } from "../../src/features/agents/types";

test("AI-1: https, loopback http and listed app schemes are allowed", () => {
  for (const uri of [
    "https://claude.ai/api/mcp/auth_callback",
    "http://localhost:5555/callback",
    "http://127.0.0.1/cb",
    "http://[::1]:80/cb",
    "cursor://anysphere.cursor-mcp/oauth/callback",
    "vscode://dev/callback",
  ]) {
    assert.ok(isAllowedRedirectUri(uri), uri);
  }
});

test("AI-1: dangerous redirect addresses are refused", () => {
  for (const uri of [
    "javascript:alert(1)",
    "data:text/html,hi",
    "http://example.com/cb",
    "http://localhost.example.com/cb",
    "https://user:pass@example.com/cb",
    "https://example.com/cb#part",
    "https://example.com/cb#",
    "java\tscript:alert(1)",
    "not a url",
    `https://example.com/${"a".repeat(2000)}`,
  ]) {
    assert.ok(!isAllowedRedirectUri(uri), uri);
  }
});

test("AI-1: a redirect address must be registered; only loopback may change its port", () => {
  const registered = ["https://example.com/cb", "http://127.0.0.1:1000/cb"];

  assert.ok(matchesRegisteredUri("https://example.com/cb", registered));
  assert.ok(matchesRegisteredUri("http://127.0.0.1:2000/cb", registered));
  for (const uri of ["https://example.com:444/cb", "https://example.com/other", "http://127.0.0.1:2000/other", "http://localhost:1000/cb"]) {
    assert.ok(!matchesRegisteredUri(uri, registered), uri);
  }
});

test("AI-1: the return host and the answer are built from the address", () => {
  assert.equal(returnHost("https://claude.ai/cb"), "claude.ai");
  assert.equal(returnHost("http://localhost:5555/cb"), "localhost:5555");
  assert.equal(returnHost("cursor://anysphere/cb"), "cursor");
  assert.equal(
    addToRedirectUri("https://example.com/cb?a=1", { code: "x y", state: undefined }),
    "https://example.com/cb?a=1&code=x+y",
  );
});

test("AI-2: the PKCE S256 transform matches the RFC 7636 example", () => {
  assert.equal(hashSecret("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM");
});

test("AI-1: the client name is cleaned, cut and has a default", () => {
  const name = (client_name?: string) =>
    registerClientSchema.parse({ client_name, redirect_uris: ["https://example.com/cb"] }).client_name;

  assert.equal(name(" Cla\u0000ude\u202e "), "Claude");
  assert.equal(name("\n\t"), "AI agent");
  assert.equal(name(undefined), "AI agent");
  assert.equal(name("a".repeat(300)).length, 100);
});

test("AI-7: a body over the limit is refused even without a declared length", async () => {
  const request = (body: string) => new Request("http://localhost/", { method: "POST", body });

  assert.equal(await readLimitedText(request("abcd"), 4), "abcd");
  assert.equal(await readLimitedText(request("abcde"), 4), null);
  assert.equal(await readLimitedText(request("ééé"), 4), null);
});
