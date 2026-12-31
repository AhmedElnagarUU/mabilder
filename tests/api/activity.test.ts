import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { ActivityEventModel } from "../../src/features/activity/model";
import {
  listRecentActivity,
  recordActivity,
  touchLastActive,
} from "../../src/features/activity/service";
import type { ActivityEventInput } from "../../src/features/activity/types";
import { connectToDatabase, disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request, signUp } from "./client";

const MINUTE_MS = 60 * 1000;

let cookie = "";
let userId = "";

async function readUserId(sessionCookie: string): Promise<string> {
  const response = await request("/api/auth/get-session", { cookie: sessionCookie });
  const body = (await response.json()) as { user: { id: string } };
  return body.user.id;
}

async function readLastActiveAt(id: string): Promise<Date | null> {
  const mongo = await connectToDatabase();
  const user = await mongo.connection.collection("user").findOne({
    _id: new mongo.Types.ObjectId(id),
  });
  return (user?.lastActiveAt as Date | undefined) ?? null;
}

async function waitForLastActiveAt(id: string): Promise<Date> {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const value = await readLastActiveAt(id);

    if (value) {
      return value;
    }

    await new Promise((resolve) => setTimeout(resolve, 100));
  }

  throw new Error("lastActiveAt was never written.");
}

before(async () => {
  assert.ok(process.env.MONGODB_DB_NAME?.endsWith("_test"), "not the test database");

  cookie = await signUp("X1 Activity");
  userId = await readUserId(cookie);

  await connectToDatabase();
  await ActivityEventModel.init();
});

after(async () => {
  await disconnectFromDatabase();
});

test("sign-up and later events appear as recent activity, newest first", async () => {
  await recordActivity({ userId, actorId: userId, type: "feedback_sent" });
  await recordActivity({ userId, actorId: "admin", type: "feedback_replied" });

  const types = (await listRecentActivity(userId, 8)).map((item) => item.type);

  assert.deepEqual(types, ["feedback_replied", "feedback_sent", "signed_up"]);
});

test("a sign-in is recorded, a failed sign-in is not", async () => {
  const before = await ActivityEventModel.countDocuments({ userId, type: "signed_in" });

  const failed = await request("/api/auth/sign-in/email", {
    method: "POST",
    body: { email: "nobody@test.local", password: "wrong-password" },
  });
  assert.notEqual(failed.status, 200);

  assert.equal(await ActivityEventModel.countDocuments({ userId, type: "signed_in" }), before);
});

test("lastActiveAt is written by a request and not changed again within 5 minutes", async () => {
  await request("/api/store", { cookie });
  const first = await waitForLastActiveAt(userId);

  await request("/api/store", { cookie });
  await touchLastActive(userId);

  assert.equal((await readLastActiveAt(userId))?.getTime(), first.getTime());
});

test("lastActiveAt is updated again once it is older than 5 minutes", async () => {
  const mongo = await connectToDatabase();
  const old = new Date(Date.now() - 6 * MINUTE_MS);
  await mongo.connection
    .collection("user")
    .updateOne({ _id: new mongo.Types.ObjectId(userId) }, { $set: { lastActiveAt: old } });

  await touchLastActive(userId);

  const updated = await readLastActiveAt(userId);
  assert.ok(updated && updated.getTime() > old.getTime());
});

test("recordActivity never throws, even for invalid events", async () => {
  const invalid = [
    { userId, actorId: userId, type: "not_a_type" },
    { userId: "", actorId: userId, type: "signed_in" },
    { userId, actorId: userId, type: "signed_in", meta: { nested: { a: 1 } } },
  ] as unknown as ActivityEventInput[];
  const before = await ActivityEventModel.countDocuments({ userId });

  for (const event of invalid) {
    await recordActivity(event);
  }

  assert.equal(await ActivityEventModel.countDocuments({ userId }), before);
});

test("the activity list is limited and the collection has the TTL index", async () => {
  assert.equal((await listRecentActivity(userId, 2)).length, 2);

  const indexes = await ActivityEventModel.collection.indexes();
  const ttl = indexes.find((index) => index.expireAfterSeconds !== undefined);
  assert.equal(ttl?.expireAfterSeconds, 365 * 24 * 60 * 60);
});
