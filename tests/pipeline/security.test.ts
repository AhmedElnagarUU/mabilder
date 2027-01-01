import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNextPath } from "../../src/features/auth/next-path";
import { isOwnProofUrl } from "../../src/features/billing/payments/types";
import { readSubmissionBody } from "../../src/features/inquiries/request";
import { clientIp } from "../../src/shared/http/client-ip";
import { BodyTooLargeError, readJson } from "../../src/shared/http/read-body";

function forwarded(value: string): Headers {
  return new Headers({ "x-forwarded-for": value });
}

// A streamed body has no Content-Length, like a chunked request.
function streamed(text: string, type = "application/json"): Request {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(text));
      controller.close();
    },
  });

  return new Request("http://localhost/", {
    method: "POST",
    headers: { "content-type": type },
    body,
    duplex: "half",
  } as RequestInit);
}

test("an address the visitor wrote into X-Forwarded-For is ignored", () => {
  assert.equal(clientIp(forwarded("1.1.1.1, 5.5.5.5"), []), "5.5.5.5");
  assert.equal(clientIp(forwarded("2.2.2.2, 5.5.5.5"), []), "5.5.5.5");
});

test("trusted proxies are skipped from the right, by address and by range", () => {
  const proxies = ["10.0.0.0/8", "172.16.0.1", "2001:db8::/32"];

  assert.equal(clientIp(forwarded("1.1.1.1, 5.5.5.5, 10.2.3.4, 172.16.0.1"), proxies), "5.5.5.5");
  assert.equal(clientIp(forwarded("2a00::1, 2001:db8::7"), proxies), "2a00:0:0:0::/64");
  assert.equal(clientIp(forwarded("::ffff:5.5.5.5, ::ffff:10.0.0.1"), proxies), "5.5.5.5");
  assert.equal(clientIp(forwarded("10.0.0.1"), proxies), "unknown");
  assert.equal(clientIp(new Headers(), proxies), "unknown");
});

test("addresses of one IPv6 network count as one client", () => {
  const client = clientIp(forwarded("2A00:1450:4001:0830::200e"), []);

  assert.equal(client, "2a00:1450:4001:830::/64");
  assert.equal(clientIp(forwarded("2a00:1450:4001:830:1:2:3:4"), []), client);
  assert.notEqual(clientIp(forwarded("2a00:1450:4001:831::200e"), []), client);
});

test("a body over the limit is refused even without a Content-Length", async () => {
  await assert.rejects(readJson(streamed(`"${"x".repeat(200)}"`), 100), BodyTooLargeError);
  assert.deepEqual(await readJson(streamed('{"name":"نور"}'), 100), { name: "نور" });
});

test("the public form refuses a large body and still reads a normal form post", async () => {
  const type = "application/x-www-form-urlencoded";

  await assert.rejects(readSubmissionBody(streamed(`name=${"x".repeat(20_000)}`, type)), SyntaxError);
  assert.deepEqual(await readSubmissionBody(streamed("name=Ann+Lee&phone=01012345678", type)), {
    body: { name: "Ann Lee", phone: "01012345678" },
    fromForm: true,
  });
});

test("the next path never leaves the site", () => {
  assert.equal(safeNextPath("/edit/1?tab=seo"), "/edit/1?tab=seo");

  for (const unsafe of ["//evil.test", "/\\evil.test", "/\t/evil.test", "/\n/evil.test", "https://evil.test", 1]) {
    assert.equal(safeNextPath(unsafe), "/dashboard", JSON.stringify(unsafe));
  }
});

test("a payment proof must be a file this user uploaded", () => {
  process.env.S3_PUBLIC_BASE_URL = "https://cdn.example.com/bucket/";
  const own = "https://cdn.example.com/bucket/users/u1/payments";

  assert.ok(isOwnProofUrl(`${own}/a1-b2.png`, "u1"));
  assert.ok(!isOwnProofUrl(`${own}/a1-b2.png`, "u2"));
  assert.ok(!isOwnProofUrl(`${own}/../../../../other/a.png`, "u1"));
  assert.ok(!isOwnProofUrl(`${own}/a.html`, "u1"));
  assert.ok(!isOwnProofUrl("https://cdn.example.com/bucket/sites/s1/editor/a.png", "u1"));
});
