import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guards";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { MessageForm } from "@/features/admin/components/message-form";
import { firstValues } from "@/features/admin/first-values";
import { countMessageGroups } from "@/features/admin/messages";
import { getMessageReceiver } from "@/features/admin/service";

export const metadata: Metadata = {
  title: "Admin new message",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminNewMessagePage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/feedback/new">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);

  const { to } = firstValues(await searchParams);
  const [counts, receiver] = await Promise.all([countMessageGroups(), to ? getMessageReceiver(to) : null]);

  return (
    <AdminShell title="New message" active="messages" back="/admin/feedback">
      <MessageForm counts={counts} initialPeople={receiver ? [receiver] : []} />
    </AdminShell>
  );
}
