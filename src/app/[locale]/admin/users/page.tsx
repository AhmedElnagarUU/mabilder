import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guards";
import { firstValues } from "@/features/admin/first-values";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { UsersList } from "@/features/admin/components/users-list";
import { listUsers } from "@/features/admin/service";
import { userListQuerySchema } from "@/features/admin/types";

export const metadata: Metadata = {
  title: "Admin users",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/users">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);

  const query = userListQuerySchema.parse(firstValues(await searchParams));

  return (
    <AdminShell title="Users" active="users">
      <UsersList users={await listUsers(query)} query={query} />
    </AdminShell>
  );
}
