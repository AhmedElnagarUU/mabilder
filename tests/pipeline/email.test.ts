import assert from "node:assert/strict";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, afterEach, before, test } from "node:test";
import { getEmailProvider } from "../../src/features/notifications/email/index";

const message = { to: "seller@example.com", subject: "New order", text: "Order 1", html: "<p>Order 1</p>" };
const env = process.env as Record<string, string | undefined>;
const names = ["NODE_ENV", "EMAIL_TRANSPORT", "RESEND_API_KEY", "EMAIL_FROM", "RESEND_BASE_URL"];
const saved = names.map((name) => env[name]);

let server: Server;
let received: { url?: string; key?: string; body: Record<string, unknown> }[] = [];
let answer: [number, object] = [200, { id: "1" }];

before(async () => {
  server = createServer((request, response) => {
    let body = "";
    request.on("data", (chunk) => (body += chunk));
    request.on("end", () => {
      received.push({ url: request.url, key: request.headers.authorization, body: JSON.parse(body) });
      response.writeHead(answer[0], { "content-type": "application/json" }).end(JSON.stringify(answer[1]));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
});

afterEach(() => {
  names.forEach((name, index) => {
    if (saved[index] === undefined) {
      delete env[name];
    } else {
      env[name] = saved[index];
    }
  });
  received = [];
});

after(() => server.close());

function chooseResend(): void {
  env.EMAIL_TRANSPORT = "resend";
  env.RESEND_API_KEY = "re_test";
  env.EMAIL_FROM = "Bochke <hello@example.com>";
  env.RESEND_BASE_URL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

test("resend sends the message from the configured address", async () => {
  chooseResend();
  await getEmailProvider().send(message);

  assert.deepEqual(received, [
    { url: "/emails", key: "Bearer re_test", body: { ...message, from: "Bochke <hello@example.com>" } },
  ]);
});

test("a refusal by resend is an error, so the email is tried again", async () => {
  chooseResend();
  answer = [403, { name: "validation_error", message: "The domain is not verified." }];
  await assert.rejects(getEmailProvider().send(message), /domain is not verified/);
});

test("resend without a key or a from address is refused", () => {
  for (const name of ["RESEND_API_KEY", "EMAIL_FROM"]) {
    chooseResend();
    delete env[name];
    assert.throws(getEmailProvider, /RESEND_API_KEY and EMAIL_FROM/);
  }
});

test("console is refused in production, where nothing is sent unless resend is chosen", async () => {
  env.NODE_ENV = "production";
  env.EMAIL_TRANSPORT = "console";
  assert.throws(getEmailProvider, /development only/);

  delete env.EMAIL_TRANSPORT;
  await getEmailProvider().send(message);
  assert.deepEqual(received, []);
});
