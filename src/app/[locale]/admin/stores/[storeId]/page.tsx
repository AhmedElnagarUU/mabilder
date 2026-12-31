import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guards";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { StoreDetailView } from "@/features/admin/components/store-detail-view";
import { getAdminStore } from "@/features/admin/stores";

export const metadata: Metadata = {
  title: "Admin store",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminStorePage({
  params,
}: PageProps<"/[locale]/admin/stores/[storeId]">) {
  const { locale, storeId } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);

  const store = await getAdminStore(storeId);

  if (!store) {
    notFound();
  }

  return (
    <AdminShell title={store.name} active="stores" back="/admin/stores">
      <StoreDetailView store={store} />
    </AdminShell>
  );
}
