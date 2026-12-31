import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guards";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { HomeView } from "@/features/admin/components/home-view";
import { getOverview, getTasks } from "@/features/admin/service";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminHomePage({
  params,
}: PageProps<"/[locale]/admin">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);

  const [stats, tasks] = await Promise.all([getOverview(), getTasks()]);

  return (
    <AdminShell title="Home" active="home">
      <HomeView stats={stats} tasks={tasks} />
    </AdminShell>
  );
}
