"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";

export type FilterItem = { id: string; category: string; card: ReactNode };

// The cards are rendered on the server; this only chooses which of them are shown.
export function CategoryFilter({
  items,
  allLabel,
  groupLabel,
  gridClass,
}: {
  items: FilterItem[];
  allLabel: string;
  groupLabel: string;
  gridClass: string;
}) {
  const [selected, setSelected] = useState("");
  const categories = [...new Set(items.map((item) => item.category).filter(Boolean))];
  const names = JSON.stringify(categories);

  // A link to "#cat-2" elsewhere on the page shows that category.
  useEffect(() => {
    const follow = () => {
      const index = /^#cat-(\d+)$/.exec(window.location.hash)?.[1];

      if (index !== undefined) {
        setSelected((JSON.parse(names) as string[])[Number(index)] ?? "");
      }
    };

    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, [names]);
  const active = categories.includes(selected) ? selected : "";
  const shown = active ? items.filter((item) => item.category === active) : items;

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
      <ul className={gridClass}>
        {shown.map((item) => (
          <Fragment key={item.id}>{item.card}</Fragment>
        ))}
      </ul>
    </>
  );
}
