import { useTranslations } from "next-intl";
import { Icon, type IconName } from "@/shared/ui/icon";

const can = ["canStore", "canOrders", "canStatus"] as const;
const cannot = ["cannotPayments", "cannotPassword", "cannotStores"] as const;

function Fact({ label, value, dir }: { label: string; value: string; dir: "auto" | "ltr" }) {
  return (
    <div>
      <dt className="text-[13px] text-muted">{label}</dt>
      <dd className="text-[15px] break-all text-ink">
        <bdi dir={dir}>{value}</bdi>
      </dd>
    </div>
  );
}

function Permissions({ title, icon, items }: { title: string; icon: IconName; items: string[] }) {
  return (
    <section>
      <h2 className="text-[15px] font-medium text-ink">{title}</h2>
      <ul className="mt-2 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-[14px] leading-[1.5] text-soft">
            <Icon name={icon} className="mt-0.5 h-4 w-4 shrink-0" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ConsentDetails({
  clientName,
  returnHost,
  email,
}: {
  clientName: string;
  returnHost: string;
  email: string;
}) {
  const t = useTranslations("agents.connect");

  return (
    <div className="space-y-5">
      <dl className="space-y-3">
        <Fact label={t("app")} value={clientName} dir="auto" />
        <Fact label={t("returnsTo")} value={returnHost} dir="ltr" />
        <Fact label={t("account")} value={email} dir="ltr" />
      </dl>
      <Permissions title={t("canTitle")} icon="check" items={can.map((key) => t(key))} />
      <Permissions title={t("cannotTitle")} icon="eye-off" items={cannot.map((key) => t(key))} />
      <p className="text-[13px] leading-[1.6] text-warn">{t("trust")}</p>
    </div>
  );
}
