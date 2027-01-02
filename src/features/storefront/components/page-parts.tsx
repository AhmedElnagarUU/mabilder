// The parts of a page with words that are more than text.
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { StorePage } from "../../store-pages/types";
import { socialUrl } from "../../stores/ending";
import { formatMoney } from "../../stores/money";
import { deliveryRows, type DeliveryRow } from "../../stores/shipping";
import type { PublicStore } from "../../stores/types";
import { whatsappUrl } from "../links";

function Facts({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="s-facts">
      {rows.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function OutsideLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" dir="ltr">
      {children}
    </a>
  );
}

// "https://www.instagram.com/name/" and "@name" both show as @name.
function instagramName(url: string): string {
  return `@${new URL(url).pathname.split("/").find(Boolean) ?? "instagram"}`;
}

export function ContactFacts({ store }: { store: PublicStore }) {
  const t = useTranslations("storefront.pages");
  const { address, hours, instagram } = store.ending.footer;
  const instagramUrl = socialUrl("instagram", instagram);

  return (
    <Facts
      rows={[
        { label: t("whatsapp"), value: <OutsideLink href={whatsappUrl(store.whatsapp)}>{store.whatsapp}</OutsideLink> },
        ...(address ? [{ label: t("address"), value: address }] : []),
        ...(hours ? [{ label: t("hours"), value: hours }] : []),
        ...(instagramUrl ? [{ label: t("instagram"), value: <OutsideLink href={instagramUrl}>{instagramName(instagramUrl)}</OutsideLink> }] : []),
      ]}
    />
  );
}

export function DeliveryPrices({ store }: { store: PublicStore }) {
  const t = useTranslations("storefront");
  const { days, freeFrom } = store.shipping;
  const money = (amount: number) => formatMoney(amount, store.currency, store.locale);

  function placeNames({ places }: DeliveryRow): string {
    if (!places) {
      return t("pages.everywhere");
    }

    return places === "others" ? t("pages.others") : new Intl.ListFormat(store.locale).format(places.map((place) => t(`governorates.${place}`)));
  }

  return (
    <>
      <h2 className="s-page-heading">{t("pages.deliveryPrice")}</h2>
      <Facts rows={deliveryRows(store).map((row) => ({ label: placeNames(row), value: row.fee === 0 ? t("cart.free") : money(row.fee) }))} />
      {days ? <p className="s-page-text">{t("checkout.arrives", { days })}</p> : null}
      {freeFrom === null ? null : <p className="s-page-text">{t("checkout.freeFrom", { price: money(freeFrom) })}</p>}
    </>
  );
}

// Rows the seller has not filled in yet are left out.
export function WordTable({ rows }: { rows: StorePage["table"] }) {
  const [head, ...body] = rows;
  const filled = body.filter((row) => row.slice(1).some(Boolean) || (row.length === 1 && row[0]));

  return head && filled.length > 0 ? (
    <div className="s-page-table">
      <table>
        <thead>
          <tr>
            {head.map((name, index) => (
              <th key={index} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filled.map((row, index) => (
            <tr key={index}>
              {row.map((cell, column) => (
                <td key={column}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : null;
}

export function Questions({ items }: { items: StorePage["questions"] }) {
  return items.length > 0 ? (
    <div className="x-questions s-page-questions">
      {items.map((item, index) => (
        <details key={`${index}-${item.question}`} open={index === 0}>
          <summary>{item.question}</summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  ) : null;
}
