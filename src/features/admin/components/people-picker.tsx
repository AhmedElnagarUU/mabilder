"use client";

import { useState, type FormEvent } from "react";
import { shopInput } from "@/features/shop/components/styles";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { MAX_PICKED_PEOPLE } from "../message-types";
import type { UserListPage } from "../types";

export type Person = { id: string; name: string; email: string };

type Found = Person[] | "failed" | null;

async function searchPeople(search: string): Promise<Found> {
  try {
    const response = await fetch(`/api/admin/users?${new URLSearchParams({ search, status: "active" })}`);
    return response.ok ? ((await response.json()) as UserListPage).items : "failed";
  } catch {
    return "failed";
  }
}

export function PeoplePicker({ people, onChange }: { people: Person[]; onChange: (people: Person[]) => void }) {
  const [search, setSearch] = useState("");
  const [found, setFound] = useState<Found>(null);
  const options = Array.isArray(found) ? found.filter((person) => !people.some(({ id }) => id === person.id)) : [];

  async function find(event: FormEvent): Promise<void> {
    event.preventDefault();
    setFound(search.trim() ? await searchPeople(search.trim()) : null);
  }

  return (
    <div className="space-y-3">
      {people.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {people.map((person) => (
            <li key={person.id} className="flex min-h-11 max-w-full items-center gap-1 rounded-full border border-accent bg-accent/15 ps-4 text-[15px] text-accent">
              <span className="truncate">{person.name || person.email}</span>
              <button
                type="button"
                aria-label={`Remove ${person.name || person.email}`}
                onClick={() => onChange(people.filter(({ id }) => id !== person.id))}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <Icon name="plus" className="h-4 w-4 rotate-45" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {people.length < MAX_PICKED_PEOPLE ? (
        <form role="search" onSubmit={(event) => void find(event)} className="flex gap-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name or email"
            aria-label="Search name or email"
            className={shopInput}
          />
          <button type="submit" className={buttonClass("secondary", "lg", "h-12! text-base!")}>
            Find
          </button>
        </form>
      ) : null}

      <div aria-live="polite">
        {found === "failed" ? <p className="text-[15px] text-danger">The search failed. Try again.</p> : null}
        {Array.isArray(found) && options.length === 0 ? <p className="text-[15px] text-muted">Nobody else found.</p> : null}
      </div>
      {options.length > 0 ? (
        <ul className="divide-y divide-line-soft rounded-card border border-line">
          {options.map(({ id, name, email }) => (
            <li key={id}>
              <button
                type="button"
                onClick={() => onChange([...people, { id, name, email }])}
                className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-start outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base text-ink">{name || "(no name)"}</span>
                  <span className="block truncate text-sm text-muted">{email}</span>
                </span>
                <Icon name="plus" className="h-5 w-5 shrink-0 text-accent" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
