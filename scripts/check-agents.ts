// Calls every agent tool on a running site, with a test account made for this. See docs/deploy.md.
//   CHECK_EMAIL=... CHECK_PASSWORD=... npm run check:agents -- https://example.com
import { call, connect, mcp, type Json } from "../tests/api/agent-client";
import { request } from "../tests/api/client";
import { agentChecks, CHECK_PAGE, CHECK_PRODUCT, CHECK_STORE, type Checker } from "./agent-checks";

const SIGN_IN_LIMIT_MS = 15_000;
// An older version of the site does not know a new tool.
const notOffered = { isError: true, content: [{ text: "The site does not offer this tool." }] };
const PICTURE = "/niches/kitchen.webp";

async function signIn(): Promise<string> {
  const body = { email: process.env.CHECK_EMAIL, password: process.env.CHECK_PASSWORD };

  if (!body.email || !body.password) {
    throw new Error("Set CHECK_EMAIL and CHECK_PASSWORD: an account made only for this check.");
  }

  const send = () => request("/api/auth/sign-in/email", { method: "POST", body });
  let response = await send();

  // The sign-in limit of the site: wait once until it is over.
  if (response.status === 429) {
    await new Promise((resolve) => setTimeout(resolve, SIGN_IN_LIMIT_MS));
    response = await send();
  }

  if (!response.ok) {
    throw new Error(`The test account cannot sign in (${response.status}).`);
  }

  return response.headers.getSetCookie().map((value) => value.split(";")[0]).join("; ");
}

// A real store must never be changed by a check.
async function requireTestAccount(check: Checker): Promise<void> {
  const answer = (await check.ask("get_store")).structuredContent as Json;

  if (answer.has_store && (answer.store.name !== CHECK_STORE || answer.store.published)) {
    throw new Error(`This account has a store that is not an unpublished "${CHECK_STORE}". Nothing was changed. Use another account.`);
  }

  if (answer.plan.state === "expired") {
    throw new Error("The trial of the test account has ended. Extend it in the admin area.");
  }
}

// What the check made, now or in an earlier run that stopped halfway.
async function cleanUp(check: Checker): Promise<void> {
  const pages = (await check.ask("list_landing_pages")).structuredContent?.pages ?? [];
  const products = (await check.ask("list_products")).structuredContent?.products ?? [];

  for (const { id, name } of pages.filter((page: Json) => page.name === CHECK_PAGE)) {
    await check.ask("delete_landing_page", { page_id: id, page_name: name });
  }

  for (const { id, name } of products.filter((product: Json) => product.name.startsWith(CHECK_PRODUCT))) {
    await check.ask("delete_product", { product_id: id, product_name: name });
  }
}

async function listTools(token: string): Promise<string[]> {
  const response = await mcp(token, { jsonrpc: "2.0", id: 1, method: "tools/list" });
  return ((await response.json()) as { result: { tools: { name: string }[] } }).result.tools.map((tool) => tool.name);
}

async function runChecks(check: Checker, tools: string[]): Promise<number> {
  const unknown = tools.filter((name) => !(name in agentChecks));
  const missing = Object.keys(agentChecks).filter((name) => !tools.includes(name));
  let failures = unknown.length + missing.length;

  unknown.forEach((name) => console.log(`FAILED  ${name}: it has no check`));
  missing.forEach((name) => console.log(`FAILED  ${name}: the site does not offer it`));

  for (const name of Object.keys(agentChecks).filter((candidate) => tools.includes(candidate))) {
    try {
      await agentChecks[name](check);
      console.log(`OK      ${name}`);
    } catch (error) {
      failures += 1;
      console.log(`FAILED  ${name}: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`);
    }
  }

  return failures;
}

async function main(): Promise<void> {
  const site = new URL(process.argv[2] ?? process.env.API_BASE_URL ?? "");
  process.env.API_BASE_URL = site.origin;

  const token = (await connect({ id: "", cookie: await signIn() })).access_token;
  const check: Checker = {
    ask: async (tool, args = {}) => (await call(token, tool, args)) ?? notOffered,
    picture: `${site.origin}${PICTURE}`,
    isLocal: ["localhost", "127.0.0.1"].includes(site.hostname),
    ids: {},
  };

  await requireTestAccount(check);
  await cleanUp(check);

  const tools = await listTools(token);
  const failures = await runChecks(check, tools);
  await cleanUp(check);

  console.log(failures === 0 ? `\nAll ${tools.length} tools work.` : `\n${failures} failed.`);
  process.exitCode = failures === 0 ? 0 : 1;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
