import { Link } from "@/shared/i18n/navigation";
import { Card } from "@/shared/ui/card";
import type { StoreListItem, StoreListPage, StoreListQuery } from "../types";
import { countOf, titleCase } from "./format";
import { EmptyState, FilterChips, Pager, SearchBox, StateBadge, StorePicture } from "./parts";

const PATH = "/admin/stores";
const cellClass = "px-4 py-3 text-start text-sm";

const states = [
  { label: "All", state: undefined },
  { label: "Open", state: "open" },
  { label: "Not open", state: "not_open" },
  { label: "Closed", state: "closed" },
] as const;

function StoreCard({ store }: { store: StoreListItem }) {
  return (
    <Link
      href={`${PATH}/${store.id}`}
      className="flex items-center gap-3 rounded-card border border-line bg-white/[0.02] p-3.5 outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      <StorePicture url={store.imageUrl} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2">
          <bdi className="truncate text-base font-medium text-ink">{store.name}</bdi>
          <StateBadge state={store.state} />
        </span>
        <span className="block text-sm text-muted">{titleCase(store.category)}</span>
        <span className="block text-sm text-soft">
          {countOf(store.products, "product")} · {countOf(store.orders, "order")}
        </span>
      </span>
    </Link>
  );
}

function StoresTable({ stores }: { stores: StoreListItem[] }) {
  return (
    <Card className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[640px]">
        <thead>
          <tr className="border-b border-line text-muted">
            {["Store", "Sells", "State", "Products", "Orders", "Owner"].map((title) => (
              <th key={title} className={`${cellClass} font-medium`}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stores.map((store) => (
            <tr key={store.id} className="border-b border-line-soft last:border-0">
              <td className={cellClass}>
                <Link href={`${PATH}/${store.id}`} className="flex items-center gap-3 font-medium text-ink hover:text-accent">
                  <StorePicture url={store.imageUrl} className="h-10 w-10" />
                  <bdi>{store.name}</bdi>
                </Link>
              </td>
              <td className={cellClass}>{titleCase(store.category)}</td>
              <td className={cellClass}>
                <StateBadge state={store.state} />
              </td>
              <td className={cellClass}>{store.products}</td>
              <td className={cellClass}>{store.orders}</td>
              <td className={cellClass}>
                <Link href={`/admin/users/${store.ownerId}`} className="hover:text-accent">
                  {store.ownerName || "(no name)"}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export function StoresList({ stores, query }: { stores: StoreListPage; query: StoreListQuery }) {
  const { search, state } = query;

  return (
    <>
      <SearchBox label="Search name or address" value={search} keep={{ state }} />
      <FilterChips
        pathname={PATH}
        label="Store state"
        chips={states.map((item) => ({ label: item.label, query: { search, state: item.state }, selected: state === item.state }))}
      />
      {stores.items.length === 0 ? (
        <EmptyState icon="store" title="No stores here" text={search ? "Try another name." : undefined} />
      ) : (
        <>
          <ul className="grid gap-2.5 md:hidden">
            {stores.items.map((store) => (
              <li key={store.id}>
                <StoreCard store={store} />
              </li>
            ))}
          </ul>
          <StoresTable stores={stores.items} />
          <Pager pathname={PATH} query={{ search, state }} page={stores.page} pageCount={stores.pageCount}>
            {countOf(stores.total, "store")}
          </Pager>
        </>
      )}
    </>
  );
}
