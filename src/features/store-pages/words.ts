// The words a page starts with, in the store's language. They state only what is true for every store: no days, prices or promises.
import { getTranslations } from "next-intl/server";
import type { StoreLocale } from "../stores/types";
import type { PageTemplate, ReadyPage } from "./names";
import { emptyPage, type PageContent } from "./types";

const sizes = ["S", "M", "L", "XL"];
const questions = ["order", "pay", "delivery", "ask"] as const;

export async function startingPage(name: ReadyPage | PageTemplate, locale: StoreLocale): Promise<PageContent> {
  const t = await getTranslations({ locale, namespace: "storePages" });
  const page: PageContent = { ...emptyPage, title: name === "empty" ? "" : t(`${name}.title`), text: name === "empty" || name === "questions" ? "" : t(`${name}.text`) };

  switch (name) {
    case "about":
      return { ...page, button: { label: t("about.button"), opens: "products" } };
    case "contact":
      return { ...page, button: { label: t("contact.button"), opens: "whatsapp" } };
    case "delivery":
      return { ...page, returns: t("delivery.returns") };
    case "questions":
      return { ...page, questions: questions.map((key) => ({ question: t(`questions.${key}.question`), answer: t(`questions.${key}.answer`) })) };
    case "sizes":
      return { ...page, table: [[t("sizes.size"), t("sizes.chest"), t("sizes.waist")], ...sizes.map((size) => [size, "", ""])] };
    case "branches":
      return { ...page, table: [[t("branches.branch"), t("branches.address"), t("branches.hours")], ["", "", ""]] };
    case "empty":
    case "returns":
    case "order":
      return page;
  }
}
