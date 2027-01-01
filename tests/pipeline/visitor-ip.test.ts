import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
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
  assert.equal(from("2001:db8::5, 2606:4700:10::1"), "2001:db8:0:0::/64");
});

test("without a list of addresses the single one is used", () => {
  assert.equal(visitorIp(new Headers({ "x-real-ip": "203.0.113.7" })), "203.0.113.7");
  assert.equal(visitorIp(new Headers()), "unknown");
});

test("one IPv6 network counts as one visitor", () => {
  const visitor = from("2A00:1450:4001:0830::200e");

  assert.equal(visitor, "2a00:1450:4001:830::/64");
  assert.equal(from("2a00:1450:4001:830:1:2:3:4"), visitor);
  assert.notEqual(from("2a00:1450:4001:831::200e"), visitor);
  assert.equal(from("::ffff:203.0.113.7"), "203.0.113.7");
});

test("a list of only Cloudflare addresses gives the last one, which the visitor cannot write", () => {
  assert.equal(from("172.68.10.9, 172.68.10.4"), "172.68.10.4");
});

test("with BEHIND_CLOUDFLARE=no an address in front of Cloudflare's is not believed", () => {
  const code = `const { TRUSTED_PROXIES, visitorIp } = require(${JSON.stringify(require.resolve("../../src/shared/visitor-ip"))});
    console.log(visitorIp(new Headers({ "x-forwarded-for": "9.9.9.9, 172.68.10.4" })), TRUSTED_PROXIES.length);`;
  const output = execFileSync(process.execPath, ["-e", code], { env: { ...process.env, BEHIND_CLOUDFLARE: "no" } });

  assert.equal(output.toString().trim(), "172.68.10.4 1");
});
