import { useTranslations } from "next-intl";
import { GuideList, GuideSection } from "./guide-section";

const examples = ["look", "create", "add", "price", "orders", "confirm", "fee", "publish", "restyle", "landingPage"] as const;
const tools = [
  "getStore",
  "createStore",
  "updateStore",
  "listProducts",
  "addProduct",
  "updateProduct",
  "deleteProduct",
  "categories",
  "storePages",
  "listOrders",
  "sales",
  "updateOrder",
  "photoLink",
  "logo",
  "updateSeo",
  "updatePixels",
  "smallChange",
  "restyle",
  "landingPages",
  "pageEnd",
  "undoPage",
  "deleteDraft",
] as const;
const limits = ["payments", "password", "stores", "deleteStore"] as const;
const safety = ["trust", "data", "check", "remove"] as const;
const problems = ["signIn", "trial", "photos", "address"] as const;

export function GuideUsage() {
  const t = useTranslations("agents.guide");

  return (
    <>
      <GuideSection title={t("examples.title")}>
        <GuideList items={examples.map((key) => t(`examples.${key}`))} />
      </GuideSection>
      <GuideSection title={t("can.title")}>
        <GuideList items={tools.map((key) => t(`can.${key}`))} />
      </GuideSection>
      <GuideSection title={t("restyle.title")}>
        <p>{t("restyle.body")}</p>
      </GuideSection>
      <GuideSection title={t("cannot.title")}>
        <GuideList items={limits.map((key) => t(`cannot.${key}`))} />
      </GuideSection>
      <GuideSection title={t("safety.title")}>
        <GuideList items={safety.map((key) => t(`safety.${key}`))} />
      </GuideSection>
      <GuideSection title={t("problems.title")}>
        <dl className="space-y-4">
          {problems.map((key) => (
            <div key={key}>
              <dt className="font-medium text-ink">{t(`problems.${key}.question`)}</dt>
              <dd>{t(`problems.${key}.answer`)}</dd>
            </div>
          ))}
        </dl>
      </GuideSection>
    </>
  );
}
