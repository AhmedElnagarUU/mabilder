import assert from "node:assert/strict";
import { test } from "node:test";
import { isProofPath, proofKey, proofPath } from "../../src/features/uploads/own-proof";
import { canKeepProofs, createProofReadUrl, createProofUploadUrl, createUploadUrl, missingS3Settings, readS3Config } from "../../src/features/uploads/s3";
import { fitInside } from "../../src/features/uploads/shrink-image";
import { buildPublicUrl, createUploadGrant } from "../../src/features/uploads/service";
import { checkFile } from "../../src/features/uploads/upload-file";
import { MAX_UPLOAD_BYTES, uploadRequestSchema } from "../../src/features/uploads/types";

const validRequest = { slotId: "products", contentType: "image/png", size: 1024 };
const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

test("U1: only jpeg, png and webp are accepted", () => {
  assert.ok(uploadRequestSchema.safeParse(validRequest).success);
  assert.ok(uploadRequestSchema.safeParse({ ...validRequest, contentType: "image/webp" }).success);
  assert.ok(!uploadRequestSchema.safeParse({ ...validRequest, contentType: "image/gif" }).success);
  assert.ok(!uploadRequestSchema.safeParse({ ...validRequest, contentType: "text/html" }).success);
});

test("U1: sizes outside 1 byte to 8 MB are rejected", () => {
  assert.ok(uploadRequestSchema.safeParse({ ...validRequest, size: MAX_UPLOAD_BYTES }).success);
  assert.ok(!uploadRequestSchema.safeParse({ ...validRequest, size: MAX_UPLOAD_BYTES + 1 }).success);
  assert.ok(!uploadRequestSchema.safeParse({ ...validRequest, size: 0 }).success);
});

test("U1: only the fixed slots are accepted", () => {
  assert.ok(uploadRequestSchema.safeParse({ ...validRequest, slotId: "payments" }).success);
  assert.ok(!uploadRequestSchema.safeParse({ ...validRequest, slotId: "editor" }).success);
  assert.ok(!uploadRequestSchema.safeParse({ ...validRequest, slotId: "../other" }).success);
});

test("CODE_RULES §7: key is stores/{storeId}/{slotId}/{uuid}.{ext} and the public URL is base + key", async () => {
  const signed: string[] = [];
  const grant = await createUploadGrant(
    uploadRequestSchema.parse({ ...validRequest, contentType: "image/jpeg" }),
    "https://cdn.example.com/",
    async (key, contentType, size) => {
      signed.push(`${key}|${contentType}|${size}`);
      return "https://signed.example.com/put";
    },
    "stores/store-1",
  );

  const publicUrlPattern = new RegExp(`^https://cdn\\.example\\.com/stores/store-1/products/${uuid}\\.jpg$`);
  assert.match(grant.publicUrl, publicUrlPattern);
  assert.equal(grant.uploadUrl, "https://signed.example.com/put");
  assert.equal(signed.length, 1);
  assert.equal(signed[0], `${grant.publicUrl.replace("https://cdn.example.com/", "")}|image/jpeg|1024`);
  assert.equal(buildPublicUrl("https://cdn.example.com", "stores/a/b.png"), "https://cdn.example.com/stores/a/b.png");
});

test("U1: the presigned URL expires in 5 minutes and signs the content type and size", async () => {
  Object.assign(process.env, {
    S3_REGION: "us-east-1",
    S3_BUCKET: "fake-bucket",
    S3_ACCESS_KEY_ID: "AKIAFAKEFAKEFAKEFAKE",
    S3_SECRET_ACCESS_KEY: "fake-secret-fake-secret-fake-secret-0000",
    S3_PUBLIC_BASE_URL: "https://cdn.example.com",
  });

  const url = new URL(await createUploadUrl("stores/store-1/products/a.png", "image/png", 1024));
  const signedHeaders = (url.searchParams.get("X-Amz-SignedHeaders") ?? "").split(";");

  assert.equal(url.searchParams.get("X-Amz-Expires"), "300");
  assert.ok(signedHeaders.includes("content-type"), "content-type is not signed");
  assert.ok(signedHeaders.includes("content-length"), "content-length is not signed");
  assert.ok(url.pathname.endsWith("/stores/store-1/products/a.png"));
});

test("U1: with S3_ENDPOINT the upload goes to that storage (Cloudflare R2), not to Amazon", async () => {
  Object.assign(process.env, {
    S3_ENDPOINT: "https://account.r2.cloudflarestorage.com",
    S3_REGION: "auto",
    S3_BUCKET: "photos",
    S3_ACCESS_KEY_ID: "fake-key",
    S3_SECRET_ACCESS_KEY: "fake-secret",
    S3_PUBLIC_BASE_URL: "https://cdn.example.com",
  });

  try {
    const url = new URL(await createUploadUrl("stores/store-1/products/a.webp", "image/webp", 1024));

    assert.equal(url.host, "account.r2.cloudflarestorage.com");
    assert.equal(url.pathname, "/photos/stores/store-1/products/a.webp");
    assert.match(url.searchParams.get("X-Amz-Credential") ?? "", /\/auto\/s3\//);
  } finally {
    delete process.env.S3_ENDPOINT;
  }
});

test("payment screenshots go to the private bucket, and are off without one", async () => {
  const key = proofKey("user-1", "0b0e7c1e-1111-4222-8333-444455556666.png") ?? "";
  delete process.env.S3_PRIVATE_BUCKET;
  assert.equal(canKeepProofs(), false);
  process.env.S3_PRIVATE_BUCKET = process.env.S3_BUCKET;
  assert.equal(canKeepProofs(), false);

  process.env.S3_PRIVATE_BUCKET = "private-bucket";
  const put = new URL(await createProofUploadUrl(key, "image/png", 10));
  const read = new URL((await createProofReadUrl(key)) ?? "");

  for (const url of [put, read]) {
    assert.ok(url.host.startsWith("private-bucket."));
    assert.equal(url.pathname, `/${key}`);
  }

  assert.equal(read.searchParams.get("X-Amz-Expires"), "60");
});

test("a screenshot address holds only a plain file name", () => {
  const file = "0b0e7c1e-1111-4222-8333-444455556666.webp";

  assert.ok(isProofPath(proofPath(`users/u/payments/${file}`)));
  assert.ok(!isProofPath(`/api/billing/payments/proofs/../${file}`));
  assert.ok(!isProofPath(`https://cdn.example.com/users/u/payments/${file}`));
  assert.equal(proofKey("u", `../../x/${file}`), null);
});

test("U2: photos shrink to the longest side, keep their shape and never grow", () => {
  assert.deepEqual(fitInside({ width: 4000, height: 3000 }, 1600), { width: 1600, height: 1200 });
  assert.deepEqual(fitInside({ width: 3000, height: 4000 }, 1600), { width: 1200, height: 1600 });
  assert.deepEqual(fitInside({ width: 800, height: 600 }, 1600), { width: 800, height: 600 });
  assert.deepEqual(fitInside({ width: 9000, height: 2 }, 1600), { width: 1600, height: 1 });
});

test("U3: a large phone photo may be picked, because it is made smaller before it is sent", () => {
  const photo = (size: number, type = "image/jpeg") => ({ size, type }) as File;

  assert.equal(checkFile(photo(12 * 1024 * 1024)), null);
  assert.equal(checkFile(photo(26 * 1024 * 1024)), "too_large");
  assert.equal(checkFile(photo(0)), "too_large");
  assert.equal(checkFile(photo(1000, "image/heic")), "invalid_type");
});

test("U3: the server can name the empty photo settings", () => {
  const { S3_BUCKET } = process.env;
  process.env.S3_BUCKET = "";

  try {
    assert.deepEqual(missingS3Settings(), ["S3_BUCKET"]);
    assert.equal(readS3Config(), null);
  } finally {
    process.env.S3_BUCKET = S3_BUCKET;
  }
});
