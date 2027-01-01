import assert from "node:assert/strict";
import { before, test } from "node:test";
import { DAILY_UPLOAD_LIMITS } from "../../src/features/uploads/types";
import { request } from "./client";
import { createOwner, createStore, type Owner } from "./store-fixtures";

let owner: Owner;
let other: Owner;
let storeId = "";

function postUpload(body: unknown, withCookie = owner.cookie): Promise<Response> {
  return request("/api/uploads", { method: "POST", cookie: withCookie, body });
}

function validBody(): Record<string, unknown> {
  return { slotId: "products", contentType: "image/png", size: 2048 };
}

before(async () => {
  owner = await createOwner("U1 Uploads Owner");
  other = await createOwner("U1 Uploads Other");
  storeId = (await createStore(owner)).id;
});

test("signed-out upload request returns 401", async () => {
  const response = await request("/api/uploads", { method: "POST", body: validBody() });
  assert.equal(response.status, 401);
});

test("without a store, photos go to a folder of the seller that does not show who it is", async () => {
  const keyOf = async () => {
    const response = await postUpload(validBody(), other.cookie);
    assert.equal(response.status, 200, await response.clone().text());
    return new URL(((await response.json()) as { publicUrl: string }).publicUrl).pathname;
  };
  const first = await keyOf();

  assert.match(first, /^\/owners\/[0-9a-f]{24}\/products\/[0-9a-f-]{36}\.png$/);
  assert.ok(!first.includes(other.id));
  assert.equal(first.split("/")[2], (await keyOf()).split("/")[2]);
});

test("invalid type, size, slot or body returns 400 invalid_request", async () => {
  const invalidBodies = [
    { ...validBody(), contentType: "image/gif" },
    { ...validBody(), size: 8 * 1024 * 1024 + 1 },
    { ...validBody(), slotId: "avatars" },
    { ...validBody(), slotId: "editor" },
    {},
  ];

  for (const body of invalidBodies) {
    const response = await postUpload(body);
    assert.equal(response.status, 400);
    assert.equal(((await response.json()) as { code: string }).code, "invalid_request");
  }
});

test("a payment screenshot works without a store and goes to the private bucket, under the user", async () => {
  const response = await postUpload(
    { slotId: "payments", contentType: "image/png", size: 2048 },
    other.cookie,
  );
  assert.equal(response.status, 200, await response.clone().text());

  const body = (await response.json()) as { uploadUrl: string; publicUrl: string };
  const file = body.publicUrl.split("/").at(-1);
  assert.match(body.publicUrl, /^\/api\/billing\/payments\/proofs\/[0-9a-f-]{36}\.png$/);
  assert.ok(new URL(body.uploadUrl).pathname.endsWith(`/test-private/users/${other.id}/payments/${file}`));

  const withoutSlot = await postUpload({ contentType: "image/png", size: 2048 });
  assert.equal(withoutSlot.status, 400);
});

test("owner gets a presigned upload URL and the public URL for the key", async () => {
  const response = await postUpload(validBody());
  assert.equal(response.status, 200, await response.clone().text());

  const body = (await response.json()) as { uploadUrl: string; publicUrl: string };
  const key = new URL(body.publicUrl).pathname.slice(1);

  assert.match(key, new RegExp(`^stores/${storeId}/products/[0-9a-f-]{36}\\.png$`));
  assert.ok(new URL(body.uploadUrl).pathname.endsWith(`/${key}`));
  assert.equal(new URL(body.uploadUrl).searchParams.get("X-Amz-Expires"), "300");
});

test("a payment screenshot opens for a minute, only for the signed-in user's own folder", async () => {
  const path = "/api/billing/payments/proofs/0b0e7c1e-1111-4222-8333-444455556666.png";
  assert.equal((await request(path)).status, 401);

  const response = await request(path, { cookie: owner.cookie });
  const opened = new URL(response.headers.get("location") ?? "");

  assert.equal(response.status, 302);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  assert.ok(opened.pathname.startsWith(`/test-private/users/${owner.id}/payments/`));
  assert.equal(opened.searchParams.get("X-Amz-Expires"), "60");
  assert.equal((await request("/api/billing/payments/proofs/..%2Fx.png", { cookie: owner.cookie })).status, 404);
});

test("uploads stop at the daily limit, also when they start together", async () => {
  const user = await createOwner("U1 Upload Limit");
  const body = { slotId: "payments", contentType: "image/png", size: 2048 };
  const answers = await Promise.all(Array.from({ length: DAILY_UPLOAD_LIMITS.payments + 10 }, () => postUpload(body, user.cookie)));

  assert.ok(answers.filter(({ status }) => status === 200).length <= DAILY_UPLOAD_LIMITS.payments);

  for (let count = 0; count < 10; count += 1) {
    await postUpload(body, user.cookie);
  }

  const refused = await postUpload(body, user.cookie);
  assert.equal(refused.status, 429);
  assert.equal(((await refused.json()) as { code: string }).code, "upload_limit");
});
