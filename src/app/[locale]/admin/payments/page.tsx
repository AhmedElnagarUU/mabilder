import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guards";
import { firstValues } from "@/features/admin/first-values";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { PaymentsList } from "@/features/admin/components/payments-list";
import { listAdminPayments } from "@/features/admin/payments";
import { getNavCounts } from "@/features/admin/service";
import { paymentListQuerySchema } from "@/features/billing/payments/types";

export const metadata: Metadata = {
  title: "Admin payments",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/payments">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);

  const { status = "pending" } = paymentListQuerySchema.parse(firstValues(await searchParams));
  const [payments, counts] = await Promise.all([listAdminPayments({ status }), getNavCounts()]);

  return (
    <AdminShell title="Payments" active="payments">
      <PaymentsList payments={payments} status={status} waiting={counts.payments} />
    </AdminShell>
  );
}
