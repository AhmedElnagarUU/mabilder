"use client";

// The cart in the browser, one per store.
import { useMemo, useSyncExternalStore } from "react";
import { dropMissing, parseCart, type CartLine, type CartProduct } from "./cart";

const listeners = new Set<() => void>();
// Used when the browser refuses to store anything (private mode, blocked storage).
const memory = new Map<string, string>();
const droppedFrom = new Set<string>();

function storageKey(slug: string): string {
  return `bochke:cart:${slug}`;
}

function read(slug: string): string {
  try {
    return window.localStorage.getItem(storageKey(slug)) ?? memory.get(slug) ?? "";
  } catch {
    return memory.get(slug) ?? "";
  }
}

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function writeCart(slug: string, lines: CartLine[]) {
  const raw = JSON.stringify(lines);

  try {
    window.localStorage.setItem(storageKey(slug), raw);
    memory.delete(slug);
  } catch {
    memory.set(slug, raw);
  }

  notify();
}

export function updateCart(slug: string, change: (lines: CartLine[]) => CartLine[]) {
  writeCart(slug, change(parseCart(read(slug))));
}

export function pruneCart(slug: string, products: CartProduct[]) {
  const lines = parseCart(read(slug));
  const kept = dropMissing(lines, products);

  if (kept.length < lines.length) {
    droppedFrom.add(slug);
    writeCart(slug, kept);
  }
}

// True once pruneCart removed something, until the page is loaded again.
export function useDroppedNotice(slug: string): boolean {
  return useSyncExternalStore(
    subscribe,
    () => droppedFrom.has(slug),
    () => false,
  );
}

// null on the server and during hydration: the cart is not known yet.
export function useCart(slug: string): CartLine[] | null {
  const raw = useSyncExternalStore<string | null>(
    subscribe,
    () => read(slug),
    () => null,
  );

  return useMemo(() => (raw === null ? null : parseCart(raw)), [raw]);
}
