// One save at a time, in order, so that an older one never lands last.
export function createSaveQueue<Result>(send: (body: string) => Promise<Result>) {
  let last: Promise<unknown> = Promise.resolve();
  let newest = "";

  function add<Value>(job: () => Promise<Value>): Promise<Value> {
    const next = last.then(job);
    last = next;
    return next;
  }

  return {
    save: (body: string): Promise<Result> => add(() => send(body)),
    // Not sent, and null, when a newer change arrived while this one waited for its turn.
    saveNewest(body: string): Promise<Result | null> {
      newest = body;
      return add(async () => (body === newest ? send(body) : null));
    },
  };
}
