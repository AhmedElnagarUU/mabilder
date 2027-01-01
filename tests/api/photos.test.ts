import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { after, before, test } from "node:test";
import { readPhoto } from "../../src/features/uploads/read-photo";
import { request } from "./client";
import { addProduct, createOwner, createStore, publish } from "./store-fixtures";

// The storage of the test server (scripts/run-api-tests.ts). It holds one photo and refuses to read any other.
const storagePort = 3101;
const publicAddress = "https://uploads.test.local";
const photoFile = readFileSync("public/niches/fashion.webp");

let storage: Server;
let slug = "";
let key = "";

const imageTool = (url: string, width = 640) =>
  request(`/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=75`, { headers: { accept: "image/webp" } });

before(async () => {
  const owner = await createOwner("Photo Sizes Owner");
  const store = await createStore(owner);

  slug = store.slug;
  key = `stores/${store.id}/products/${randomUUID()}.webp`;
  storage = createServer((incoming, response) => {
    const found = incoming.url?.split("?")[0] === `/test-bucket/${key}`;
    response.writeHead(found ? 200 : 403, { "content-type": "image/webp" }).end(found ? photoFile : undefined);
  });
  await new Promise<void>((resolve) => storage.listen(storagePort, "127.0.0.1", resolve));
  await addProduct(owner, { photos: [`${publicAddress}/${key}`] });
  await addProduct(owner, { name: "Pasted", photos: ["https://example.com/shirt.jpg"] });
  await publish(owner);
});

after(() => new Promise((resolve) => storage.close(resolve)));

test("every size on the store page opens, and is as wide as it says", async () => {
  const page = (await (await request(`/store/${slug}`)).text()).replaceAll("&amp;", "&");
  const choices = [...page.matchAll(/(\/_next\/image\?url=[^ ",]+) (\d+)w/g)];

  assert.deepEqual([...new Set(choices.map(([, , width]) => width))], ["256", "640", "1080"]);
  assert.ok(page.includes(`${publicAddress}/${key} 1600w`));

  const original = readPhoto(photoFile);
  assert.ok(original);

  for (const [, address, width] of choices.slice(0, 3)) {
    const response = await request(address, { headers: { accept: "image/webp" } });
    const facts = readPhoto(Buffer.from(await response.arrayBuffer()));

    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "image/webp");
    assert.equal(facts?.width, Math.min(Number(width), original.width));
  }
});

test("a photo pasted from another site stays as it is", async () => {
  const page = await (await request(`/store/${slug}`)).text();
  assert.match(page, /<img src="https:\/\/example\.com\/shirt\.jpg" alt/);
});

test("the image tool refuses other sites, other files of the app and other widths", async () => {
  const path = `/api/photos/${key.replace("stores/", "").replace("/products", "")}`;

  assert.equal((await imageTool(`${publicAddress}/${key}`)).status, 400);
  assert.equal((await imageTool("https://example.com/shirt.jpg")).status, 400);
  assert.equal((await imageTool("/niches/fashion.webp")).status, 400);
  assert.equal((await imageTool(`${path}?size=2`)).status, 400);
  assert.equal((await imageTool(path, 700)).status, 400);
  assert.equal((await request("/api/photos/someone/file.webp")).status, 404);
});

test("when the storage refuses to be read, the photo's public address is used", async () => {
  const other = `${randomUUID()}.webp`;
  const storeId = key.split("/")[1];
  const response = await request(`/api/photos/${storeId}/${other}`);

  assert.equal(response.status, 302);
  assert.equal(response.headers.get("location"), `${publicAddress}/stores/${storeId}/products/${other}`);
});
