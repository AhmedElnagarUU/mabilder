// The pictures load a few at a time, so the page stays quick and the server is not asked for all at once.
const AT_ONCE = 3;
let loading = 0;
const waiting: (() => void)[] = [];

function startNext(): void {
  while (loading < AT_ONCE && waiting.length > 0) {
    loading += 1;
    waiting.shift()?.();
  }
}

// Calls start when it is this picture's turn. The returned function must be called once it is loaded or gone.
export function takeTurn(start: () => void): () => void {
  let state: "waiting" | "loading" | "done" = "waiting";

  function begin(): void {
    state = "loading";
    start();
  }

  waiting.push(begin);
  startNext();

  return () => {
    if (state === "loading") {
      loading -= 1;
      startNext();
    } else if (state === "waiting") {
      waiting.splice(waiting.indexOf(begin), 1);
    }

    state = "done";
  };
}
