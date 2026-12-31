import { storeUrl } from "@/features/stores/store-url";
import { Link } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { Icon } from "@/shared/ui/icon";
import type { AdminStoreDetail } from "../types";
import { formatDate, titleCase } from "./format";
import { PlanBadge, planUntil, Row, Stat, StateBadge, StorePicture } from "./parts";
import { StoreActions } from "./store-actions";

const languages: Record<string, string> = { en: "English", ar: "Arabic" };
const pixelLabels: Record<string, string> = {
  meta: "Meta",
  tiktok: "TikTok",
  snapchat: "Snapchat",
  ga4: "Google Analytics",
  clarity: "Clarity",
};

export function StoreDetailView({ store }: { store: AdminStoreDetail }) {
  return (
    <div className="max-w-2xl space-y-3">
      <Card className="flex items-center gap-3 p-4">
        <StorePicture url={store.imageUrl} />
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm text-muted">
            {titleCase(store.category)} · since {formatDate(store.createdAt)}
          </p>
          <StateBadge state={store.state} />
        </div>
        {store.state === "open" && !store.ownerInactive ? (
          <a
            href={storeUrl(store.slug)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open the store"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-soft outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-accent/40"
          >
            <Icon name="external" className="h-[18px] w-[18px]" />
          </a>
        ) : null}
      </Card>

      {store.closedReason ? (
        <Card className="border-danger/25 bg-danger-soft p-4">
          <p className="text-sm text-danger">You closed this store. Reason:</p>
          <p className="mt-1 text-[15px] break-words whitespace-pre-line">{store.closedReason}</p>
        </Card>
      ) : null}

      <div className="grid grid-cols-2 gap-2.5">
        <Stat label="Products" value={store.products} note={`${store.soldOut} sold out`} />
        <Stat label="Orders" value={store.orders} note={`${store.orders7Days} this week`} />
      </div>

      <Card className="px-4 py-2">
        <dl className="divide-y divide-line-soft">
          <Row label="Owner">
            <Link href={`/admin/users/${store.ownerId}`} className="text-accent hover:underline">
              {store.ownerName || store.ownerEmail || "(no name)"}
            </Link>
            {store.ownerInactive ? " (deactivated)" : ""}
          </Row>
          <Row label="Plan">
            <PlanBadge plan={store.plan} /> <span className="block text-sm text-muted">{planUntil(store.plan)}</span>
          </Row>
          <Row label="Address">
            <bdi>{store.slug}</bdi>
          </Row>
          <Row label="Language">{languages[store.locale] ?? store.locale}</Row>
          <Row label="Look">{titleCase(store.look)}</Row>
          <Row label="Pixels">{store.pixels.map((name) => pixelLabels[name] ?? name).join(", ") || "None"}</Row>
        </dl>
      </Card>

      <Link
        href={`/admin/feedback/new?to=${store.ownerId}`}
        className={buttonClass("secondary", "lg", "w-full text-base!")}
      >
        <Icon name="message" className="h-5 w-5" />
        Send the owner a message
      </Link>
      <StoreActions storeId={store.id} name={store.name} closed={store.state === "closed"} />
    </div>
  );
}
