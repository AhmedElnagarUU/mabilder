import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { ActivityEventModel } from "../../src/features/activity/model";
import { SubscriptionModel } from "../../src/features/billing/model";
import { ProjectModel } from "../../src/features/projects/model";
import { buildSiteContent } from "../../src/features/site-creation/build-content";
import {
  GenerationRefusedError,
  MAX_GENERATIONS_PER_DAY,
} from "../../src/features/site-creation/generation/limits";
import { SiteModel } from "../../src/features/site-creation/model";
import { generateContent } from "../../src/features/site-creation/service";
import { businessBriefSchema } from "../../src/features/site-creation/types";
import { DAILY_UPLOAD_LIMITS } from "../../src/features/uploads/types";
import { connectToDatabase, disconnectFromDatabase } from "../../src/shared/db/mongoose";
import { stubModel } from "../pipeline/stub-model";
import { deleteAllSites, request, signUp } from "./client";

const brief = {
  businessName: "Security Studio",
  industry: "Interior design",
  description: "A small interior design studio.",
  locale: "en",
};
const content = buildSiteContent(businessBriefSchema.parse(brief));

let cookie = "";
let user: { id: string; email: string };
let siteId = "";

function refusedWith(code: string) {
  return (error: unknown) => error instanceof GenerationRefusedError && error.code === code;
}

function signIn(email: string, password: string): Promise<Response> {
  return request("/api/auth/sign-in/email", { method: "POST", body: { email, password } });
}

// Other test files sign in at the same time from the same address, so a 429 is retried.
async function signInStatus(email: string, password: string): Promise<number> {
  let response = await signIn(email, password);

  for (let attempt = 0; attempt < 6 && response.status === 429; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 3_000));
    response = await signIn(email, password);
  }

  return response.status;
}

before(async () => {
  await connectToDatabase();
  cookie = await signUp("Security Owner");
  user = ((await (await request("/api/auth/get-session", { cookie })).json()) as { user: typeof user }).user;

  const created = await request("/api/sites", { method: "POST", cookie, body: brief });
  siteId = ((await created.json()) as { site: { id: string } }).site.id;
  const saved = await request(`/api/sites/${siteId}/content`, { method: "PUT", cookie, body: content });
  assert.equal(saved.status, 200);
});

after(async () => {
  await deleteAllSites(cookie);
  await disconnectFromDatabase();
});

test("every response carries the security headers", async () => {
  for (const path of ["/en/sign-in", "/api/sites"]) {
    const { headers } = await request(path);

    assert.equal(headers.get("x-powered-by"), null);
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.equal(headers.get("x-frame-options"), "SAMEORIGIN");
    assert.match(headers.get("strict-transport-security") ?? "", /max-age=\d+/);
    assert.match(headers.get("content-security-policy") ?? "", /frame-ancestors 'self'/);
    assert.ok(!headers.get("content-security-policy")?.includes("sandbox"));
  }
});

test("customer pages are sandboxed and only their theme files load without a session", async () => {
  for (const base of [`/preview/${siteId}`, `/api/sites/${siteId}/template-preview/agenvo`]) {
    const page = await request(`${base}/index.html`, { cookie });
    const policy = page.headers.get("content-security-policy") ?? "";

    assert.equal(page.status, 200);
    assert.match(policy, /sandbox allow-scripts/);
    assert.ok(!policy.includes("allow-same-origin"));
    assert.equal((await request(`${base}/assets/site.css`)).status, 200);
    assert.equal((await request(`${base}/index.html`)).status, 404);
    assert.equal((await request(`${base}/assets/..%2Findex.html`)).status, 404);
  }
});

// Only just over: the server hangs up on a refused body, so a much larger one may see a reset instead.
test("a body over the limit gets 400", async () => {
  const body = { ...content, padding: "x".repeat(2_000_000) };
  assert.equal((await request(`/api/sites/${siteId}/content`, { method: "PUT", cookie, body })).status, 400);
});

test("payment uploads stop at the daily limit", async () => {
  const body = { slotId: "payments", contentType: "image/png", size: 1000 };

  for (let count = 0; count < DAILY_UPLOAD_LIMITS.payments; count += 1) {
    assert.equal((await request("/api/uploads", { method: "POST", cookie, body })).status, 200);
  }

  const refused = await request("/api/uploads", { method: "POST", cookie, body });
  assert.equal(refused.status, 429);
  assert.equal(((await refused.json()) as { code: string }).code, "upload_limit");
});

test("the stored generation error is not sent to the browser", async () => {
  await SiteModel.updateOne({ _id: siteId }, { error: "ENOENT /srv/app/secret" });
  const { site } = (await (await request(`/api/sites/${siteId}`, { cookie })).json()) as { site: { error: string } };
  await SiteModel.updateOne({ _id: siteId }, { error: null });

  assert.equal(site.error, "generation_failed");
});

test("generation is refused while one runs and after the daily limit, before any AI call", async () => {
  const stub = stubModel(() => assert.fail("the AI was called"));
  const generate = () => generateContent(user.id, siteId, () => stub.model);

  await SiteModel.updateOne({ _id: siteId }, { status: "generating" });
  await assert.rejects(generate(), refusedWith("generation_running"));
  await SiteModel.updateOne({ _id: siteId }, { status: "ready" });

  await ActivityEventModel.insertMany(
    Array.from({ length: MAX_GENERATIONS_PER_DAY }, () => ({
      userId: user.id,
      actorId: user.id,
      type: "site_generation_failed",
    })),
  );
  await assert.rejects(generate(), refusedWith("generation_limit"));
});

test("a deactivated account looks like any other to someone without its password", async () => {
  const mongo = await connectToDatabase();
  const users = mongo.connection.collection("user");
  const filter = { _id: new mongo.Types.ObjectId(user.id) };

  await users.updateOne(filter, { $set: { inactive: true } });
  assert.equal(await signInStatus(user.email, "wrong-password"), 401);
  assert.equal(await signInStatus(user.email, "q1-test-password"), 403);
  await users.updateOne(filter, { $set: { inactive: false } });
});

test("an expired account cannot change projects, and nothing is written", async () => {
  await SubscriptionModel.create({
    userId: user.id,
    provider: "manual",
    status: "ended",
    currentPeriodEnd: new Date(),
  });

  const refused = await request("/api/projects", {
    method: "POST",
    cookie,
    body: { title: { en: "Late" }, photos: [{ url: "https://example.com/a.jpg" }], showOnHome: true },
  });

  assert.equal(refused.status, 402);
  assert.equal(await ProjectModel.countDocuments({ siteId }), 0);
});
