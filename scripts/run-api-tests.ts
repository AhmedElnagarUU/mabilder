import { spawn, type ChildProcess } from "node:child_process";
import { existsSync } from "node:fs";
import { connectToDatabase, disconnectFromDatabase } from "../src/shared/db/mongoose";

const port = 3100;
const baseUrl = `http://localhost:${port}`;
const startTimeoutMs = 60_000;
const testCronSecret = "test-cron-secret";
const testWebhookSecret = `whsec_${Buffer.from("test-polar-webhook-secret").toString("base64")}`;
const testFiles = ".generator-build/tests/api/*.test.js";
const testAdminEnv = {
  ADMIN_EMAIL: "admin@test.local",
  ADMIN_PASSWORD: "test-admin-password",
  ADMIN_SESSION_SECRET: "test-admin-session-secret-0123456789",
  PRO_PRICE_EGP: "500",
};

// Fake values: presigning is a local computation, and tests/api/photos.test.ts answers at this endpoint.
const testS3Env = {
  S3_ENDPOINT: "http://127.0.0.1:3101",
  S3_REGION: "us-east-1",
  S3_BUCKET: "test-bucket",
  S3_PRIVATE_BUCKET: "test-private",
  S3_ACCESS_KEY_ID: "AKIAFAKEFAKEFAKEFAKE",
  S3_SECRET_ACCESS_KEY: "fake-secret-fake-secret-fake-secret-0000",
  S3_PUBLIC_BASE_URL: "https://uploads.test.local",
};

function getTestDatabaseName(): string {
  const name = process.env.MONGODB_DB_NAME;

  if (!name) {
    throw new Error("MONGODB_DB_NAME is not set.");
  }

  return `${name}_test`;
}

async function dropTestDatabase(name: string): Promise<void> {
  const mongoose = await connectToDatabase();

  try {
    if (!name.endsWith("_test") || mongoose.connection.name !== name) {
      throw new Error(`Refusing to drop "${mongoose.connection.name}": not the test database.`);
    }

    await mongoose.connection.dropDatabase();
  } finally {
    await disconnectFromDatabase();
  }
}

async function isServerAnswering(): Promise<boolean> {
  try {
    await fetch(`${baseUrl}/api/store`);
    return true;
  } catch {
    return false;
  }
}

function startServer(databaseName: string): ChildProcess {
  return spawn(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "start", "-p", String(port)],
    {
      env: {
        ...process.env,
        MONGODB_DB_NAME: databaseName,
        BETTER_AUTH_URL: baseUrl,
        EMAIL_TRANSPORT: "none",
        CRON_SECRET: testCronSecret,
        ...testAdminEnv,
        ...testS3Env,
        POLAR_WEBHOOK_SECRET: testWebhookSecret,
      },
      stdio: ["ignore", "inherit", "inherit"],
    },
  );
}

async function waitForServer(server: ChildProcess): Promise<void> {
  const deadline = Date.now() + startTimeoutMs;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`next start exited with code ${server.exitCode}.`);
    }

    if (await isServerAnswering()) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  throw new Error(`next start did not answer on port ${port} within ${startTimeoutMs} ms.`);
}

function runTests(): Promise<number> {
  const tests = spawn(process.execPath, ["--test", testFiles], {
    env: {
      ...process.env,
      API_BASE_URL: baseUrl,
      EMAIL_TRANSPORT: "none",
      CRON_SECRET: testCronSecret,
      ...testAdminEnv,
      POLAR_WEBHOOK_SECRET: testWebhookSecret,
    },
    stdio: "inherit",
  });

  return new Promise((resolve) => tests.on("exit", (code) => resolve(code ?? 1)));
}

// The same command the owner runs against the live site, here with a new account.
async function checkAgents(): Promise<number> {
  const account = { email: "agent-check@test.local", password: "test-check-password" };
  const headers = { origin: baseUrl, "content-type": "application/json" };
  await fetch(`${baseUrl}/api/auth/sign-up/email`, { method: "POST", headers, body: JSON.stringify({ name: "Check", ...account }) });

  const env = { ...process.env, CHECK_EMAIL: account.email, CHECK_PASSWORD: account.password };
  const check = spawn(process.execPath, [".generator-build/scripts/check-agents.js", baseUrl], { env, stdio: "inherit" });

  return new Promise((resolve) => check.on("exit", (code) => resolve(code ?? 1)));
}

function stopServer(server: ChildProcess): Promise<void> {
  if (server.exitCode !== null) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    server.on("exit", () => resolve());
    server.kill();
  });
}

async function main(): Promise<void> {
  if (!existsSync(".next/BUILD_ID")) {
    throw new Error("No production build found. Run npm run build first.");
  }

  if (await isServerAnswering()) {
    throw new Error(`Port ${port} is already in use. Stop that server first.`);
  }

  const databaseName = getTestDatabaseName();
  process.env.MONGODB_DB_NAME = databaseName;

  await dropTestDatabase(databaseName);

  const server = startServer(databaseName);

  try {
    await waitForServer(server);
    const tests = await runTests();
    process.exitCode = tests || (await checkAgents());
  } finally {
    await stopServer(server);
    await dropTestDatabase(databaseName);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
