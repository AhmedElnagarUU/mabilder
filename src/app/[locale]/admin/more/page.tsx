import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guards";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { MoreView } from "@/features/admin/components/more-view";
import { getNavCounts } from "@/features/admin/service";

export const metadata: Metadata = {
  title: "Admin menu",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminMorePage({
  params,
}: PageProps<"/[locale]/admin/more">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);

  const { messages } = await getNavCounts();

  return (
    <AdminShell title="More" active="more">
      <MoreView newMessages={messages} />
    </AdminShell>
  );
}
