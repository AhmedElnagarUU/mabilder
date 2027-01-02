"use client";

import { Fragment, useState, type ReactNode } from "react";

export type FilterItem = { id: string; category: string; price: number; card: ReactNode };
const orders = ["newest", "cheapest", "dearest"] as const;
type Order = (typeof orders)[number];

function inOrder(items: FilterItem[], order: Order): FilterItem[] {
  return order === "newest" ? items : [...items].sort((a, b) => (order === "cheapest" ? a.price - b.price : b.price - a.price));
}

// The cards are rendered on the server; this only chooses which of them are shown.
export function CategoryFilter({
  items,
  categories,
  allLabel,
  groupLabel,
  gridClass,
  sort,
}: {
  items: FilterItem[];
  categories: string[];
  allLabel: string;
  groupLabel: string;
  gridClass: string;
  // Its words, when the order can be changed. The products come newest first.
  sort?: Record<Order | "label", string>;
}) {
  const [selected, setSelected] = useState("");
  const [order, setOrder] = useState<Order>("newest");
  const active = categories.includes(selected) ? selected : "";
  const shown = inOrder(active ? items.filter((item) => item.category === active) : items, order);

  return (
    <>
      {categories.length > 0 ? (
        <div role="group" aria-label={groupLabel} className="s-chips">
          {["", ...categories].map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={category === active}
              onClick={() => setSelected(category)}
              className="s-chip"
            >
              {category || allLabel}
            </button>
          ))}
        </div>
      ) : null}
      {sort ? (
        <label className="s-sort">
          <span className="sr-only">{sort.label}</span>
          <select value={order} onChange={(event) => setOrder(event.target.value as Order)}>
            {orders.map((name) => (
              <option key={name} value={name}>
                {sort[name]}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <ul className={gridClass}>
        {shown.map((item) => (
          <Fragment key={item.id}>{item.card}</Fragment>
        ))}
      </ul>
    </>
  );
}
