import assert from "node:assert/strict";
import { test } from "node:test";
import { visitorIp } from "../../src/shared/visitor-ip";

const from = (forwarded: string, realIp?: string) =>
  visitorIp(new Headers({ "x-forwarded-for": forwarded, ...(realIp ? { "x-real-ip": realIp } : {}) }));

test("the visitor is the address the last proxy saw, not one the visitor wrote", () => {
  assert.equal(from("203.0.113.7"), "203.0.113.7");
  assert.equal(from("1.1.1.1, 203.0.113.7"), "203.0.113.7");
  assert.equal(from("not-an-address, 203.0.113.7"), "203.0.113.7");
});

test("Cloudflare's own addresses are skipped, so visitors behind it are told apart", () => {
  assert.equal(from("203.0.113.7, 172.68.10.4"), "203.0.113.7");
  assert.equal(from("9.9.9.9, 203.0.113.7, 172.68.10.4"), "203.0.113.7");
  assert.equal(from("2001:db8::5, 2606:4700:10::1"), "2001:db8::5");
});

test("without a list of addresses the single one is used", () => {
  assert.equal(visitorIp(new Headers({ "x-real-ip": "203.0.113.7" })), "203.0.113.7");
  assert.equal(visitorIp(new Headers()), "unknown");
});
