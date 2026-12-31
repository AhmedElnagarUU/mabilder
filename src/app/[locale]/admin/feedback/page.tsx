import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { requireAdminPage } from "@/features/admin/auth/guards";
import { firstValues } from "@/features/admin/first-values";
import { AdminShell } from "@/features/admin/components/admin-shell";
import { FeedbackInbox } from "@/features/admin/components/feedback-inbox";
import { listFeedbackInbox } from "@/features/admin/service";
import { feedbackListQuerySchema } from "@/features/feedback/types";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";

export const metadata: Metadata = {
  title: "Admin messages",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminFeedbackPage({
  params,
  searchParams,
}: PageProps<"/[locale]/admin/feedback">) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);

  const query = feedbackListQuerySchema.parse(firstValues(await searchParams));

  return (
    <AdminShell
      title="Messages"
      active="messages"
      action={
        <Link href="/admin/feedback/new" className={buttonClass("accent", "md")}>
          <Icon name="plus" className="h-4 w-4" />
          New message
        </Link>
      }
    >
      <FeedbackInbox page={await listFeedbackInbox(query)} query={query} />
    </AdminShell>
  );
}
