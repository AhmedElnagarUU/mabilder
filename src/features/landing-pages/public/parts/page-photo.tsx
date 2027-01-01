import { useTranslations } from "next-intl";
import { Photo } from "../../../storefront/components/photo";

// Until the seller adds a photo, its place is marked.
export function PagePhoto({ src, alt, sizes, eager }: { src: string | undefined; alt: string; sizes: string; eager?: boolean }) {
  const t = useTranslations("offer");

  return src ? <Photo src={src} alt={alt} sizes={sizes} eager={eager} className="lp-photo" /> : <span className="lp-photo lp-no-photo">{t("noPhoto")}</span>;
}
