"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "@/shared/i18n/navigation";

const NewOrders = createContext(0);

export function useNewOrders(): number {
  return useContext(NewOrders);
}

async function readNewOrders(): Promise<number | null> {
  try {
    const response = await fetch("/api/orders/new", { cache: "no-store" });
    return response.ok ? ((await response.json()) as { count: number }).count : null;
  } catch {
    return null;
  }
}

// The menus stay in place between pages, so the number of new orders is asked again on each page, without waiting for it.
export function NewOrdersProvider({ initial, children }: { initial: number; children: ReactNode }) {
  const pathname = usePathname();
  const [count, setCount] = useState(initial);
  const known = useRef(`${pathname} ${initial}`);

  useEffect(() => {
    const now = `${pathname} ${initial}`;

    if (known.current === now) {
      return;
    }

    known.current = now;
    let current = true;
    void readNewOrders().then((read) => {
      if (current && read !== null) {
        setCount(read);
      }
    });

    return () => {
      current = false;
    };
  }, [pathname, initial]);

  return <NewOrders.Provider value={count}>{children}</NewOrders.Provider>;
}
