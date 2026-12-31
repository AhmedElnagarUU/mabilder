import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { connectToDatabase, disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";

after(disconnectFromDatabase);

const address = { "x-forwarded-for": "198.51.100.23" };
const post = (path: string, body: object, headers: Record<string, string> = address) =>
  request(`/api/auth${path}`, { method: "POST", body, headers });

// The email itself is not sent in tests, so the link's secret is read where better-auth keeps it.
async function readToken(): Promise<string> {
  const mongo = await connectToDatabase();
  const [saved] = await mongo.connection.collection("verification").find({ identifier: /^reset-password:/ }).sort({ createdAt: -1 }).toArray();
  return String(saved.identifier).slice("reset-password:".length);
}

test("a seller who forgot the password chooses a new one with the emailed link, once", async () => {
  const email = `reset-${randomUUID()}@test.local`;
  const created = await post("/sign-up/email", { name: "Reset", email, password: "old-password-1" });
  assert.equal(created.status, 200);
  const oldSession = created.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");

  const asked = await post("/request-password-reset", { email, redirectTo: "/en/reset-password" });
  assert.equal(asked.status, 200);
  const token = await readToken();

  assert.equal((await post("/reset-password", { newPassword: "short", token })).status, 400);
  assert.equal((await post("/reset-password", { newPassword: "new-password-2", token })).status, 200);
  assert.equal((await post("/reset-password", { newPassword: "new-password-3", token })).status, 400);

  assert.equal((await post("/sign-in/email", { email, password: "old-password-1" })).status, 401);
  assert.equal((await post("/sign-in/email", { email, password: "new-password-2" })).status, 200);
  assert.equal((await request("/api/store", { cookie: oldSession })).status, 401);
});

test("an unknown email gets the same answer as a known one", async () => {
  const answer = await post("/request-password-reset", { email: "nobody@test.local", redirectTo: "/en/reset-password" });
  assert.equal(answer.status, 200);
  assert.equal((await request("/en/forgot-password")).status, 200);
  assert.equal((await request("/ar/reset-password?token=x")).status, 200);
});

test("behind Cloudflare, one visitor's attempts do not block another", async () => {
  const signIn = (visitor: string) =>
    post("/sign-in/email", { email: "nobody@test.local", password: "wrong-password" }, { "x-forwarded-for": `${visitor}, 172.68.10.4` });

  for (let attempt = 0; attempt < 4; attempt += 1) {
    await signIn("198.51.100.40");
  }

  assert.equal((await signIn("198.51.100.40")).status, 429);
  assert.equal((await signIn("198.51.100.41")).status, 401);
});
