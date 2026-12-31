import assert from "node:assert/strict";
import { before, test } from "node:test";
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

test("a product photo without a store returns 404", async () => {
  assert.equal((await postUpload(validBody(), other.cookie)).status, 404);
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

test("the payments slot works without a store and keys the file under the user", async () => {
  const response = await postUpload(
    { slotId: "payments", contentType: "image/png", size: 2048 },
    other.cookie,
  );
  assert.equal(response.status, 200, await response.clone().text());

  const body = (await response.json()) as { publicUrl: string };
  const key = new URL(body.publicUrl).pathname.slice(1);
  assert.match(key, new RegExp(`^users/${other.id}/payments/[0-9a-f-]{36}\\.png$`));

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
