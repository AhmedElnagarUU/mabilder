import assert from "node:assert/strict";
import { test } from "node:test";
import { createSaveQueue } from "../../src/features/designs/components/customize/save-queue";

// A server that answers only when told to, and remembers what it was sent.
function slowServer() {
  const sent: string[] = [];
  const answers: (() => void)[] = [];
  const send = (body: string) => {
    sent.push(body);
    return new Promise<string>((resolve) => answers.push(() => resolve(`saved ${body}`)));
  };

  return { sent, send, answer: (index: number) => answers[index]() };
}

const turn = () => new Promise((resolve) => setImmediate(resolve));

test("a second save waits for the first, and a change that is no longer the newest is not sent", async () => {
  const server = slowServer();
  const queue = createSaveQueue(server.send);
  const first = queue.saveNewest("a");
  await turn();
  const second = queue.saveNewest("b");
  const third = queue.saveNewest("c");

  await turn();
  assert.deepEqual(server.sent, ["a"]);

  server.answer(0);
  assert.equal(await first, "saved a");
  assert.equal(await second, null);
  await turn();
  assert.deepEqual(server.sent, ["a", "c"]);

  server.answer(1);
  assert.equal(await third, "saved c");
});

test("publishing saves its own content after the change before it, even when a newer change follows", async () => {
  const server = slowServer();
  const queue = createSaveQueue(server.send);
  void queue.saveNewest("a");
  await turn();
  const published = queue.save("b");
  void queue.saveNewest("c");

  await turn();
  server.answer(0);
  await turn();
  assert.deepEqual(server.sent, ["a", "b"]);

  server.answer(1);
  assert.equal(await published, "saved b");
  await turn();
  assert.deepEqual(server.sent, ["a", "b", "c"]);
});
