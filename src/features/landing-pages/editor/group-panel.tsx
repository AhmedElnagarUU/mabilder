import type { ReactNode } from "react";
import type { Group } from "./page-draft";

// One group of the form. It opens and closes, and a missing field inside it can be found by name.
export function GroupPanel({
  group, title, open, problem, onToggle, children,
}: {
  group: Group;
  title: string;
  open: boolean;
  // Said next to the title of a closed group that holds a mistake.
  problem?: string;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section data-group={group} className="rounded-panel border border-line">
      <h2>
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="flex min-h-14 w-full items-center justify-between gap-3 rounded-panel px-4 text-start text-base font-medium text-ink outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          <span>
            {title}
            {problem ? <span className="block text-[15px] font-normal text-danger">{problem}</span> : null}
          </span>
          <span aria-hidden className="text-2xl text-muted">
            {open ? "−" : "+"}
          </span>
        </button>
      </h2>
      {open ? <div className="space-y-5 p-4 pt-1">{children}</div> : null}
    </section>
  );
}

// Marks where a field is, so that "what is missing" can go to it.
export function Spot({ field, children }: { field: string; children: ReactNode }) {
  return (
    <div data-field={field} className="min-w-0 scroll-mt-4">
      {children}
    </div>
  );
}
