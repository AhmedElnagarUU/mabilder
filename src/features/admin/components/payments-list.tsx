import { Link } from "@/shared/i18n/navigation";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import type { PaymentStatus } from "../../billing/payments/types";
import type { AdminPaymentList, AdminPaymentRow } from "../types";
import { formatDateTime, relativeTime } from "./format";
import { Avatar, EmptyState, FilterChips, Row } from "./parts";
import { PaymentActions } from "./payment-actions";

const methodLabels = {
  vodafone_cash: "Vodafone Cash",
  instapay: "InstaPay",
  other_wallet: "Other wallet",
};

const tabs: Record<PaymentStatus, { label: string; empty: string }> = {
  pending: { label: "To check", empty: "No payments to check" },
  approved: { label: "Approved", empty: "No approved payments" },
  rejected: { label: "Rejected", empty: "No rejected payments" },
};

function PaymentCard({ payment, expectedPrice }: { payment: AdminPaymentRow; expectedPrice: number | null }) {
  const proofHref = `/api/admin/payments/${payment.id}/proof`;
  const wrongAmount = expectedPrice !== null && payment.amount !== expectedPrice;

  return (
    <Card className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <Avatar name={payment.userName || payment.userEmail} />
        <div className="min-w-0 flex-1">
          <Link href={`/admin/users/${payment.userId}`} className="block truncate font-medium text-ink hover:text-accent">
            {payment.userName || payment.userEmail || "(no name)"}
          </Link>
          <p className="text-sm text-muted">
            {methodLabels[payment.method]} · {relativeTime(payment.createdAt)}
          </p>
        </div>
        <p className="shrink-0 text-lg font-medium">
          {payment.amount} {payment.currency}
        </p>
      </div>

      {wrongAmount ? <p className="text-sm text-warn">The Pro price is now {expectedPrice} EGP.</p> : null}

      {payment.status === "pending" ? (
        payment.proofImageUrl ? (
          <a href={proofHref} target="_blank" rel="noopener" aria-label="See the screenshot large">
            {/* eslint-disable-next-line @next/next/no-img-element -- the seller's own upload, from the private storage */}
            <img
              src={proofHref}
              alt="Payment screenshot"
              loading="lazy"
              className="h-56 w-full rounded-xl border border-line bg-black/40 object-contain"
            />
          </a>
        ) : (
          <p className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-muted">No screenshot sent</p>
        )
      ) : null}

      <dl className="divide-y divide-line-soft">
        <Row label="Sender phone">{payment.senderPhone ?? "-"}</Row>
        <Row label="Reference">{payment.reference ?? "-"}</Row>
        <Row label="Sent">{formatDateTime(payment.createdAt)}</Row>
        {payment.status === "pending" ? null : (
          <Row label="Answer">
            <Badge tone={payment.status === "approved" ? "success" : "danger"}>{payment.status}</Badge>
            {payment.note ? <span className="block pt-1 text-sm text-muted">{payment.note}</span> : null}
          </Row>
        )}
      </dl>

      {payment.status === "pending" ? (
        <div className="mt-auto">
          <PaymentActions paymentId={payment.id} />
        </div>
      ) : payment.proofImageUrl ? (
        <a href={proofHref} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center text-sm text-accent hover:underline">
          See the screenshot
        </a>
      ) : null}
    </Card>
  );
}

export function PaymentsList({
  payments,
  status,
  waiting,
}: {
  payments: AdminPaymentList;
  status: PaymentStatus;
  waiting: number;
}) {
  return (
    <>
      <FilterChips
        pathname="/admin/payments"
        label="Payments"
        chips={(Object.keys(tabs) as PaymentStatus[]).map((name) => ({
          label: name === "pending" && waiting > 0 ? `${tabs[name].label} · ${waiting}` : tabs[name].label,
          query: { status: name === "pending" ? undefined : name },
          selected: name === status,
        }))}
      />
      {payments.items.length === 0 ? (
        <EmptyState
          icon={status === "pending" ? "check" : "card"}
          title={tabs[status].empty}
          text={status === "pending" ? "New payments will show here." : undefined}
        />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {payments.items.map((payment) => (
            <li key={payment.id}>
              <PaymentCard payment={payment} expectedPrice={payments.expectedPriceEgp} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
