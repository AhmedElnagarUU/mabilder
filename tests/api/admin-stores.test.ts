import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { signAdminSession } from "../../src/features/admin/auth/token";
import type { StoreListPage, UserListPage } from "../../src/features/admin/types";
import { EmailOutboxModel, NotificationModel } from "../../src/features/notifications/model";
import type { Store } from "../../src/features/stores/types";
import { connectToDatabase, disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { request } from "./client";
import {
  addProduct,
  createOwner,
  createStore,
  orderBody,
  patchStore,
  postOrder,
  publish,
  readCode,
  updateUser,
  type Owner,
} from "./store-fixtures";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const cookie = `admin_session=${signAdminSession(process.env.ADMIN_SESSION_SECRET ?? "", Date.now() + HOUR_MS)}`;

let owner: Owner;
let store: Store;

function postAdmin(path: string, body?: unknown, as = cookie): Promise<Response> {
  return request(`/api/admin/${path}`, { method: "POST", cookie: as, body: body ?? {} });
}

async function findListed(state: string): Promise<StoreListPage> {
  const response = await request(`/api/admin/stores?search=${store.slug}&state=${state}`, { cookie });
  assert.equal(response.status, 200);
  return (await response.json()) as StoreListPage;
}

function messagesFor(userId: string) {
  return NotificationModel.find({ userId, type: "admin_message" }).lean();
}

before(async () => {
  assert.ok(process.env.MONGODB_DB_NAME?.endsWith("_test"), "not the test database");
  await connectToDatabase();
  owner = await createOwner("Admin Store Owner");
  store = await createStore(owner);
});

after(disconnectFromDatabase);

test("only the admin can list, close and open stores or send messages", async () => {
  for (const as of ["", owner.cookie]) {
    assert.equal((await request("/api/admin/stores", { cookie: as })).status, 401);
    assert.equal((await postAdmin(`stores/${store.id}/close`, { reason: "Not allowed" }, as)).status, 401);
    assert.equal((await postAdmin(`stores/${store.id}/open`, {}, as)).status, 401);
    assert.equal((await postAdmin("messages", { group: "all", text: "Hello" }, as)).status, 401);
  }
});

test("a closed store is shut for customers and its seller, until the admin opens it", async () => {
  const product = await addProduct(owner);
  await publish(owner);
  const order = orderBody([{ productId: product.id, quantity: 1 }], product.price);
  assert.equal((await postOrder(store.slug, order)).status, 201);
  assert.equal((await request(`/store/${store.slug}`)).status, 200);

  const [listed] = (await findListed("open")).items;
  assert.deepEqual([listed.products, listed.orders, listed.ownerName], [1, 1, "Admin Store Owner"]);
  assert.ok(!JSON.stringify(listed).includes("Sara Ali"), "a customer's name reached the admin");

  assert.equal((await postAdmin(`stores/${store.id}/close`, { reason: " " })).status, 400);
  assert.equal((await postAdmin("stores/0123456789abcdef01234567/close", { reason: "Not allowed" })).status, 404);
  assert.equal((await postAdmin(`stores/${store.id}/close`, { reason: "Not allowed here" })).status, 200);
  // A second press must not tell the seller twice.
  assert.equal((await postAdmin(`stores/${store.id}/close`, { reason: "Again" })).status, 200);

  assert.equal((await findListed("open")).total, 0);
  assert.equal((await findListed("closed")).total, 1);
  assert.equal((await request(`/store/${store.slug}`)).status, 404);
  const refusedOrder = orderBody([{ productId: product.id, quantity: 1 }], product.price);
  assert.equal((await postOrder(store.slug, refusedOrder)).status, 404);

  const reopen = await patchStore(owner, { published: true });
  assert.equal(reopen.status, 403);
  assert.equal(await readCode(reopen), "store_closed");
  // An owner's own save cannot touch the reason.
  assert.equal((await patchStore(owner, { closedReason: null })).status, 400);

  const own = (await (await request("/api/store", { cookie: owner.cookie })).json()) as { store: Store };
  assert.equal(own.store.closedReason, "Not allowed here");
  const notices = await NotificationModel.find({ userId: owner.id, type: "store_closed" }).lean();
  assert.deepEqual(notices.map((notice) => notice.params), [{ reason: "Not allowed here" }]);

  for (const page of ["/en/shop", "/en/shop/settings", "/en/shop/settings/general"]) {
    assert.ok((await (await request(page, { cookie: owner.cookie })).text()).includes("Not allowed here"), page);
  }

  const detail = await (await request(`/en/admin/stores/${store.id}`, { cookie })).text();
  assert.ok(detail.includes("Not allowed here"));
  assert.ok(!detail.includes("Sara Ali"));

  assert.equal((await postAdmin(`stores/${store.id}/open`)).status, 200);
  assert.equal((await request(`/store/${store.slug}`)).status, 200);
});

test("a message reaches the picked sellers only, by email only when asked", async () => {
  const [first, second, other] = await Promise.all(["Msg One", "Msg Two", "Msg Three"].map(createOwner));
  await updateUser(second, { $set: { inactive: true } });

  const sent = await postAdmin("messages", { userIds: [first.id, second.id], text: "  Hello {name}\nthere " });
  assert.deepEqual(await sent.json(), { ok: true, sent: 1 });
  assert.deepEqual((await messagesFor(first.id)).map((item) => item.params), [{ text: "Hello {name}\nthere" }]);
  assert.equal((await messagesFor(second.id)).length + (await messagesFor(other.id)).length, 0);
  assert.equal(await EmailOutboxModel.countDocuments({ type: "admin_message", "params.text": "Hello {name}\nthere" }), 0);

  const mailed = await postAdmin("messages", { userIds: [first.id], text: "By email", email: true });
  assert.equal(mailed.status, 200);
  assert.equal(await EmailOutboxModel.countDocuments({ type: "admin_message", "params.text": "By email" }), 1);

  assert.equal((await postAdmin("messages", { userIds: [second.id], text: "Hi" })).status, 409);
  assert.equal((await postAdmin("messages", { userIds: [], text: "Hi" })).status, 400);
  assert.equal((await postAdmin("messages", { userIds: [first.id], text: " " })).status, 400);
  assert.equal((await postAdmin("messages", { group: "nobody", text: "Hi" })).status, 400);
});

test("plan groups pick the right sellers, in the user list and in messages", async () => {
  const [ending, fresh, ended] = await Promise.all(["Plan Ending", "Plan Fresh", "Plan Ended"].map(createOwner));
  await updateUser(ending, { $set: { createdAt: new Date(Date.now() - 12 * DAY_MS) } });
  await updateUser(ended, { $set: { createdAt: new Date(Date.now() - 60 * DAY_MS) } });

  const listed = async (plan: string) => {
    const response = await request(`/api/admin/users?search=Plan&plan=${plan}`, { cookie });
    return ((await response.json()) as UserListPage).items.map((user) => user.id);
  };
  const [trial, week, expired] = await Promise.all(["trial", "trial_ending", "expired"].map(listed));

  assert.ok(trial.includes(ending.id) && trial.includes(fresh.id) && !trial.includes(ended.id));
  assert.ok(week.includes(ending.id) && !week.includes(fresh.id));
  assert.ok(expired.includes(ended.id) && !expired.includes(fresh.id));

  assert.equal((await postAdmin("messages", { group: "trial_ending", text: "Ends soon" })).status, 200);
  assert.equal((await messagesFor(ending.id)).length, 1);
  assert.equal((await messagesFor(fresh.id)).length + (await messagesFor(ended.id)).length, 0);
});
