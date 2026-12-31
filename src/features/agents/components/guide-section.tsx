import type { ReactNode } from "react";
import { panel } from "@/features/shop/components/styles";

export function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={`${panel} min-w-0 space-y-3 text-[15px] leading-[1.7] text-soft`}>
      <h2 className="text-lg font-medium text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function GuideList({ items, ordered = false }: { items: string[]; ordered?: boolean }) {
  const List = ordered ? "ol" : "ul";

  return (
    <List className={`space-y-2 ps-5 ${ordered ? "list-decimal" : "list-disc"}`}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </List>
  );
}
