"use client";

import { useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

// The list under "Shop" on wide screens. It opens under the mouse or with a press, and closes when something in it is chosen,
// with Escape, or when the mouse or the focus leaves it.
export function ShopList({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  function hover(event: PointerEvent, next: boolean): void {
    if (event.pointerType === "mouse") {
      setOpen(next);
    }
  }

  function leave(event: FocusEvent<HTMLDivElement>): void {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }

  function press(event: KeyboardEvent): void {
    if (event.key === "Escape" && open) {
      setOpen(false);
      button.current?.focus();
    }
  }

  return (
    <div className="hd-shop" onPointerEnter={(event) => hover(event, true)} onPointerLeave={(event) => hover(event, false)} onBlur={leave} onKeyDown={press}>
      {/* A mouse has already opened it by the time it clicks. */}
      <button ref={button} type="button" aria-expanded={open} onClick={(event) => setOpen(event.detail > 0 ? true : !open)}>
        {label}
        <span aria-hidden className="hd-shop-arrow" />
      </button>
      <div className="hd-shop-box" hidden={!open} onClick={(event) => (event.target as Element).closest("a") && setOpen(false)}>
        <ul>{children}</ul>
      </div>
    </div>
  );
}
