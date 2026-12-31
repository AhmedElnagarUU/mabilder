import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guards";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { StoresList } from "@/features/admin/components/stores-list";
import { firstValues } from "@/features/admin/first-values";
import { listAdminStores } from "@/features/admin/stores";
import { storeListQuerySchema } from "@/features/admin/types";

export const metadata: Metadata = {
  title: "Admin stores",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminStoresPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/stores">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);

  const query = storeListQuerySchema.parse(firstValues(await searchParams));

  return (
    <AdminShell title="Stores" active="stores">
      <StoresList stores={await listAdminStores(query)} query={query} />
    </AdminShell>
  );
}
