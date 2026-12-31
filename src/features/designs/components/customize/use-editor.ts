import { useState } from "react";
import type { OwnContent } from "../../types";

const MAX_STEPS = 50;

type Step = { content: OwnContent; field: string | null };
type History = { content: OwnContent; earlier: Step[] };

// The content being changed, with the steps back. Typing in one field is one step.
export function useEditor(initial: OwnContent) {
  const [{ content, earlier }, setHistory] = useState<History>({ content: initial, earlier: [] });

  function change(changes: Partial<OwnContent>, field: string | null = null): void {
    setHistory((current) => {
      const sameField = field !== null && current.earlier.at(-1)?.field === field;

      return {
        content: { ...current.content, ...changes },
        earlier: sameField ? current.earlier : [...current.earlier.slice(1 - MAX_STEPS), { content: current.content, field }],
      };
    });
  }

  function undo(): void {
    setHistory((current) => {
      const last = current.earlier.at(-1);
      return last ? { content: last.content, earlier: current.earlier.slice(0, -1) } : current;
    });
  }

  return { content, change, undo, canUndo: earlier.length > 0 };
}
