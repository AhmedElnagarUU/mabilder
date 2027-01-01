import assert from "node:assert/strict";
import { test } from "node:test";
import { cardSizes, photoSrcSet } from "../../src/features/storefront/photo-sizes";
import { likelyOwnPhotoPath, ownPhotoKey, ownPhotoPath } from "../../src/features/uploads/own-photo";

const base = "https://photos.example.com";
const storeId = "66b000000000000000000001";
const file = "0f8fad5b-d9cb-469f-a165-70867728950e.webp";
const url = `${base}/stores/${storeId}/products/${file}`;
const path = `/api/photos/${storeId}/${file}`;

test("only a store photo in our own bucket has an address inside the app", () => {
  assert.equal(ownPhotoPath(url, base), path);
  assert.equal(ownPhotoPath(url, `${base}/`), path);
  assert.equal(ownPhotoPath(url.replace(base, "https://other.example.com"), base), null);
  assert.equal(ownPhotoPath(url.replace(base, `${base}.evil.com`), base), null);
  assert.equal(ownPhotoPath(`${base}/users/${storeId}/payments/${file}`, base), null);
  assert.equal(ownPhotoPath(`${url}?size=1`, base), null);
  assert.equal(ownPhotoPath("/niches/fashion.webp", base), null);
  assert.equal(ownPhotoPath(url, ""), null);
});

test("the file name cannot leave the photo folder of the store", () => {
  assert.equal(ownPhotoKey(storeId, file), `stores/${storeId}/products/${file}`);
  assert.equal(ownPhotoKey(storeId, `../payments/${file}`), null);
  assert.equal(ownPhotoKey("..", file), null);
  assert.equal(ownPhotoKey(storeId, file.replace("webp", "svg")), null);
});

test("a photo of a seller without a store has its own folder and address", () => {
  const ownerUrl = `${base}/owners/${storeId}/products/${file}`;
  const ownerPath = `/api/photos/owner-${storeId}/${file}`;

  assert.equal(ownPhotoPath(ownerUrl, base), ownerPath);
  assert.equal(likelyOwnPhotoPath(ownerUrl), ownerPath);
  assert.equal(ownPhotoKey(`owner-${storeId}`, file), `owners/${storeId}/products/${file}`);
  assert.equal(ownPhotoKey("owner-..", file), null);
  assert.equal(ownPhotoKey(`owner-${storeId}`, `../payments/${file}`), null);
});

test("our own photo is offered in three sizes and as it is; any other photo only as it is", () => {
  const before = process.env.S3_PUBLIC_BASE_URL;

  try {
    process.env.S3_PUBLIC_BASE_URL = base;
    const choices = photoSrcSet(url)?.split(", ") ?? [];
    assert.deepEqual(choices.map((choice) => choice.split(" ")[1]), ["256w", "640w", "1080w", "1600w"]);
    assert.equal(choices[0], `/_next/image?url=${encodeURIComponent(path)}&w=256&q=75 256w`);
    assert.equal(choices[3], `${url} 1600w`);
    assert.equal(photoSrcSet("https://other.example.com/a.jpg"), undefined);

    delete process.env.S3_PUBLIC_BASE_URL;
    assert.equal(photoSrcSet(url), undefined);
    // The cart runs in the browser, without the setting: the server gives it the address inside the app.
    assert.equal(photoSrcSet(path)?.split(", ").length, 4);
  } finally {
    if (before === undefined) {
      delete process.env.S3_PUBLIC_BASE_URL;
    } else {
      process.env.S3_PUBLIC_BASE_URL = before;
    }
  }
});

test("the first product of an uneven list, and a product alone, are as wide as a phone", () => {
  assert.match(cardSizes("lead", 0, 5), /, 100vw$/);
  assert.match(cardSizes("lead", 0, 4), /, 50vw$/);
  assert.match(cardSizes("even", 0, 1), /, 100vw$/);
  assert.match(cardSizes("even", 0, 5), /, 50vw$/);
});
