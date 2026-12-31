import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import type { UserListItem, UserListPage, UserListQuery } from "../types";
import { countOf, formatDate, formatDateTime, relativeTime } from "./format";
import { Avatar, EmptyState, FilterChips, Pager, PlanBadge, planUntil, SearchBox } from "./parts";

const PATH = "/admin/users";
const cellClass = "px-4 py-3 text-start text-sm";

const filters = [
  { label: "All" },
  { label: "Trial", plan: "trial" },
  { label: "Ends this week", plan: "trial_ending" },
  { label: "Pro", plan: "active" },
  { label: "Ended", plan: "expired" },
  { label: "Deactivated", status: "inactive" },
] as const;

function UserBadge({ user }: { user: UserListItem }) {
  return user.inactive ? <Badge tone="danger">Deactivated</Badge> : <PlanBadge plan={user.plan} />;
}

function UserCard({ user }: { user: UserListItem }) {
  return (
    <Link
      href={`${PATH}/${user.id}`}
      className="block rounded-card border border-line bg-white/[0.02] p-3.5 outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
    >
      <span className="flex items-center gap-3">
        <Avatar name={user.name || user.email} />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-ink">{user.name || "(no name)"}</span>
          <span className="block truncate text-sm text-muted">{user.email}</span>
        </span>
        <UserBadge user={user} />
      </span>
      <span className="mt-3 grid gap-1 border-t border-line-soft pt-2.5 text-sm text-muted">
        <span className="flex justify-between gap-3">
          <span className="truncate">{user.store ? <>Store: <bdi>{user.store.name}</bdi></> : "No store yet"}</span>
          <span className="shrink-0">{planUntil(user.plan)}</span>
        </span>
        <span className="flex justify-between gap-3">
          <span>Joined {formatDate(user.createdAt)}</span>
          <span className="shrink-0">{user.lastActiveAt ? `Active ${relativeTime(user.lastActiveAt)}` : "Never active"}</span>
        </span>
      </span>
    </Link>
  );
}

function UsersTable({ users }: { users: UserListItem[] }) {
  return (
    <Card className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[820px]">
        <thead>
          <tr className="border-b border-line text-muted">
            {["Name", "Email", "Plan", "Store", "Last active", "Joined"].map((title) => (
              <th key={title} className={`${cellClass} font-medium`}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-line-soft last:border-0">
              <td className={cellClass}>
                <Link href={`${PATH}/${user.id}`} className="font-medium text-ink hover:text-accent">
                  {user.name || "(no name)"}
                </Link>
              </td>
              <td className={cellClass}>{user.email}</td>
              <td className={cellClass}>
                <UserBadge user={user} />
                <span className="block pt-1 text-xs text-muted">{planUntil(user.plan)}</span>
              </td>
              <td className={cellClass}>
                {user.store ? (
                  <Link href={`/admin/stores/${user.store.id}`} className="hover:text-accent">
                    <bdi>{user.store.name}</bdi>
                  </Link>
                ) : (
                  <span className="text-muted">None</span>
                )}
              </td>
              <td className={cellClass}>{formatDateTime(user.lastActiveAt)}</td>
              <td className={cellClass}>{formatDate(user.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}

export function UsersList({ users, query }: { users: UserListPage; query: UserListQuery }) {
  const { search, plan, status, sort } = query;
  const byJoined = sort === "joined";

  return (
    <>
      <SearchBox label="Search name or email" value={search} keep={{ plan, status, sort }} />
      <FilterChips
        pathname={PATH}
        label="Plan"
        chips={filters.map((item) => {
          const target = { plan: undefined, status: undefined, ...item };
          return {
            label: item.label,
            query: { search, sort, plan: target.plan, status: target.status },
            selected: plan === target.plan && status === target.status,
          };
        })}
      />
      {users.items.length === 0 ? (
        <EmptyState icon="users" title="No users here" text={search ? "Try another name or email." : undefined} />
      ) : (
        <>
          <ul className="grid gap-2.5 md:hidden">
            {users.items.map((user) => (
              <li key={user.id}>
                <UserCard user={user} />
              </li>
            ))}
          </ul>
          <UsersTable users={users.items} />
          <Pager pathname={PATH} query={{ search, plan, status, sort }} page={users.page} pageCount={users.pageCount}>
            {countOf(users.total, "user")} ·{" "}
            <Link
              href={{
                pathname: PATH,
                query: {
                  ...(search && { search }),
                  ...(plan && { plan }),
                  ...(status && { status }),
                  sort: byJoined ? "lastActive" : "joined",
                },
              }}
              className="inline-flex min-h-11 items-center text-accent hover:underline"
            >
              {byJoined ? "Sort by last active" : "Sort by newest"}
            </Link>
          </Pager>
        </>
      )}
    </>
  );
}
