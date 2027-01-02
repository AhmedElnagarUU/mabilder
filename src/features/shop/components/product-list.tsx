import { useTranslations } from "next-intl";
import type { Product } from "@/features/products/types";
import { formatMoney } from "@/features/stores/money";
import type { StoreCurrency, StoreLocale } from "@/features/stores/types";
import { Link } from "@/shared/i18n/navigation";
import { WarmLink } from "@/shared/i18n/warm-link";
import { Badge } from "@/shared/ui/badge";
import { Icon } from "@/shared/ui/icon";
import { panel, primaryButton } from "./styles";

function ProductState({ product }: { product: Product }) {
  const t = useTranslations("shop.products");

  if (!product.active) {
    return <Badge className="text-[13px]!">{t("hidden")}</Badge>;
  }

  if (product.stock === 0) {
    return (
      <Badge tone="danger" className="text-[13px]!">
        {t("soldOut")}
      </Badge>
    );
  }

  return <span className="text-[15px] text-muted">{t("stock", { count: product.stock })}</span>;
}

export function ProductList({
  products,
  currency,
  locale,
}: {
  products: Product[];
  currency: StoreCurrency;
  locale: StoreLocale;
}) {
  const t = useTranslations("shop.products");

  if (products.length === 0) {
    return (
      <div className={`${panel} space-y-4 py-10 text-center`}>
        <Icon name="camera" className="mx-auto h-10 w-10 text-accent" />
        <p className="text-base text-soft">{t("empty")}</p>
        <Link href="/shop/products/new" className={primaryButton}>
          {t("addFirst")}
        </Link>
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {products.map((product) => (
        <li key={product.id}>
          <WarmLink href={`/shop/products/${product.id}`} className={`${panel} flex items-center gap-3 p-3`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.photos[0]} alt="" loading="lazy" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
            <span className="min-w-0 flex-1 space-y-1">
              <span dir="auto" className="block truncate text-base font-medium text-ink">
                {product.name}
              </span>
              <span className="block text-base text-soft">{formatMoney(product.price, currency, locale)}</span>
              <ProductState product={product} />
            </span>
            <Icon name="chevron" className="h-5 w-5 shrink-0 -rotate-90 text-muted rtl:rotate-90" />
          </WarmLink>
        </li>
      ))}
    </ul>
  );
}
