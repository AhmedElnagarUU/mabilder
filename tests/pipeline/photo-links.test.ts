import assert from "node:assert/strict";
import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { fetchPhoto, type FetchedPhoto } from "../../src/features/uploads/fetch-photo";
import { isPublicAddress } from "../../src/features/uploads/public-address";
import { readPhoto } from "../../src/features/uploads/read-photo";
import { storeFile } from "../../src/features/uploads/s3";
import { MAX_UPLOAD_BYTES } from "../../src/features/uploads/types";

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAMAAAACCAIAAAASFvFNAAAAC0lEQVR4nGNgwAkAABoAAYjPYTQAAAAASUVORK5CYII=", "base64");
const jpeg = Buffer.from([
  0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2, 0xff, 0xc4, 0, 3, 9, 0xff, 0xff, 0xc2, 0, 11, 8, 0x04, 0xb0, 0x06, 0x40, 3, 0, 0, 0, 0,
]);

function webp(kind: string, body: number[]): Buffer {
  return Buffer.concat([Buffer.from(`RIFF0000WEBP${kind}0000`, "latin1"), Buffer.from(body), Buffer.alloc(12)]);
}

const stored: { url?: string; type?: string; file: Buffer }[] = [];
let server: Server;
let base = "";

const answer: RequestListener = (request, response) => {
  const send = (status: number, headers: Record<string, string>, body: string | Buffer = "") => response.writeHead(status, headers).end(body);

  if (request.method === "PUT") {
    const parts: Buffer[] = [];
    request.on("data", (part: Buffer) => parts.push(part));
    request.on("end", () => {
      stored.push({ url: request.url, type: request.headers["content-type"], file: Buffer.concat(parts) });
      send(200, {});
    });
    return;
  }

  switch (request.url) {
    case "/photo":
      return send(200, { "content-type": "text/html" }, png);
    case "/page":
      return send(200, { "content-type": "image/png" }, "<html>a page with a photo</html>");
    case "/moved":
      return send(302, { location: "/photo" });
    case "/inside":
      return send(302, { location: "http://10.0.0.1/photo" });
    case "/file":
      return send(302, { location: "file:///etc/passwd" });
    case "/loop":
      return send(302, { location: "/loop" });
    case "/large":
      return send(200, { "content-type": "image/png" }, Buffer.concat([png, Buffer.alloc(MAX_UPLOAD_BYTES)]));
    default:
      return send(404, {});
  }
};

before(async () => {
  server = createServer(answer);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

after(() => {
  server.closeAllConnections();
  server.close();
});

const onlyTestServer = (address: string) => address === "127.0.0.1";

test("AI-8: only public addresses may be opened", () => {
  const closed = [
    "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1",
    "::1", "::", "fe80::1", "fd00::1", "::ffff:127.0.0.1", "::ffff:8.8.8.8", "64:ff9b::7f00:1", "2002:7f00:1::", "2001:db8::1", "localhost", "",
  ];

  assert.deepEqual(closed.filter(isPublicAddress), []);
  assert.deepEqual(["8.8.8.8", "172.32.0.1", "104.18.0.1", "2606:4700::1111"].filter((address) => !isPublicAddress(address)), []);
});

test("AI-8: a link into the server's own network is refused, however it is written", async () => {
  const { port } = server.address() as AddressInfo;

  for (const host of ["127.0.0.1", "localhost", "2130706433", "0x7f.1", "[::1]", "[::ffff:127.0.0.1]"]) {
    assert.equal(await fetchPhoto(`http://${host}:${port}/photo`), "not_reachable", host);
  }

  assert.equal(await fetchPhoto(`${base}/inside`, onlyTestServer), "not_reachable");
  assert.equal(await fetchPhoto(`${base}/file`, onlyTestServer), "not_reachable");
});

test("AI-8: a photo is read by its bytes, not by the type the website gives", async () => {
  const direct = (await fetchPhoto(`${base}/photo`, onlyTestServer)) as FetchedPhoto;
  assert.deepEqual(direct.facts, { contentType: "image/png", width: 3, height: 2 });
  assert.deepEqual(((await fetchPhoto(`${base}/moved`, onlyTestServer)) as FetchedPhoto).file, png);

  assert.equal(await fetchPhoto(`${base}/page`, onlyTestServer), "not_a_photo");
  assert.equal(await fetchPhoto(`${base}/large`, onlyTestServer), "photo_too_large");
  assert.equal(await fetchPhoto(`${base}/loop`, onlyTestServer), "not_reachable");
  assert.equal(await fetchPhoto(`${base}/gone`, onlyTestServer), "not_reachable");
});

test("AI-8: other kinds of links are refused", async () => {
  for (const link of ["", "photo.jpg", "file:///etc/passwd", "ftp://example.com/a.jpg", "https://user:pass@example.com/a.jpg"]) {
    assert.equal(await fetchPhoto(link), "bad_link", link);
  }
});

test("AI-8: the size of JPG and WebP photos is read", () => {
  assert.deepEqual(readPhoto(jpeg), { contentType: "image/jpeg", width: 1600, height: 1200 });
  assert.deepEqual(readPhoto(webp("VP8X", [0, 0, 0, 0, 0x3f, 0x06, 0, 0xaf, 0x04, 0])), { contentType: "image/webp", width: 1600, height: 1200 });
  assert.deepEqual(readPhoto(webp("VP8L", [0x2f, 0x3f, 0xc6, 0x2b, 0x01])), { contentType: "image/webp", width: 1600, height: 1200 });
  assert.deepEqual(readPhoto(webp("VP8 ", [0, 0, 0, 0x9d, 1, 0x2a, 0x40, 0x06, 0xb0, 0x04])), { contentType: "image/webp", width: 1600, height: 1200 });
  assert.deepEqual([Buffer.alloc(0), Buffer.from("RIFF"), png.subarray(0, 12), jpeg.subarray(0, 6)].map(readPhoto), [null, null, null, null]);
});

test("AI-8: a copied photo is stored with its type", async () => {
  Object.assign(process.env, {
    S3_ENDPOINT: base,
    S3_REGION: "auto",
    S3_BUCKET: "photos",
    S3_ACCESS_KEY_ID: "fake-key",
    S3_SECRET_ACCESS_KEY: "fake-secret",
    S3_PUBLIC_BASE_URL: "https://cdn.example.com",
  });

  await storeFile("stores/s1/products/a.png", "image/png", png);
  assert.equal(stored.length, 1);
  assert.match(stored[0].url ?? "", /^\/photos\/stores\/s1\/products\/a\.png/);
  assert.equal(stored[0].type, "image/png");
  assert.deepEqual(stored[0].file, png);
});
