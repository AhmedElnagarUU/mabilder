import { getMessages } from "next-intl/server";
import { pageMessages } from "../public/page-messages";
import type { MessagesByLocale } from "./page-canvas";

// Both languages, because a page's language is changed in the editor.
export async function loadPageMessages(): Promise<MessagesByLocale> {
  const [en, ar] = await Promise.all([getMessages({ locale: "en" }), getMessages({ locale: "ar" })]);
  return { en: pageMessages(en), ar: pageMessages(ar) };
}
