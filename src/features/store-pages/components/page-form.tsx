"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { PhotoInput } from "@/features/shop/components/photo-input";
import { SaveStatusBar } from "@/features/shop/components/save-status-bar";
import { SearchPreview } from "@/features/shop/components/search-preview";
import { panel, quietButton, shopInput } from "@/features/shop/components/styles";
import { Toggle } from "@/features/shop/components/toggle";
import { shippingPath, storePagesPath } from "@/features/shop/store-path";
import { useSave } from "@/features/shop/use-save";
import { Link } from "@/shared/i18n/navigation";
import { slugOf } from "@/shared/slug";
import { buttonClass } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import type { PageContact } from "../live-preview";
import { toReadyPage } from "../names";
import { draftPage, readPageDraft, toPageDraft, type PageDraft } from "../page-draft";
import type { PageContent } from "../types";
import { LivePage } from "./live-page";
import { QuestionsField } from "./questions-field";
import { TableField } from "./table-field";

type Props = {
  // null: a new page.
  slug: string | null;
  page: PageContent;
  // Only for Contact us.
  contact: PageContact | null;
  categories: { name: string; slug: string }[];
  store: { name: string; url: string };
};

const contactFields = [
  { key: "address", max: 160 },
  { key: "hours", max: 120 },
  { key: "instagram", max: 200 },
] as const;
type ErrorField = "title" | "photoUrl" | "text" | "button" | "questions" | "table" | "contact";

export function PageForm({ slug, page, contact, categories, store }: Props) {
  const t = useTranslations("shop.storePages");
  const common = useTranslations("shop.common");
  const { busy, done, error, fail, send, edited } = useSave();
  const [draft, setDraft] = useState(() => toPageDraft(page, contact));
  const [invalid, setInvalid] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const ready = slug === null ? null : toReadyPage(slug);
  const address = slug ?? slugOf(draft.title);
  const path = slug === null ? "/api/store-pages" : `/api/store-pages/${encodeURIComponent(slug)}`;
  const shown = useMemo(() => draftPage(draft, address), [draft, address]);

  function set<Key extends keyof PageDraft>(key: Key, value: PageDraft[Key]): void {
    edited();
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function fieldError(field: ErrorField): string | undefined {
    return invalid.includes(field) ? t(`errors.${field}`) : undefined;
  }

  function submit(event: FormEvent): void {
    event.preventDefault();
    const read = readPageDraft(draft);
    setInvalid(read.ok ? [] : read.fields);

    if (read.ok) {
      void send(path, slug === null ? "POST" : "PATCH", read.input, storePagesPath);
    } else {
      fail("invalid_request");
    }
  }

  return (
    <form onSubmit={submit} noValidate className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-8">
      <div className="space-y-5">
        <FormField label={t("title")} error={fieldError("title")}>
          <input className={shopInput} dir="auto" maxLength={60} value={draft.title} onChange={(event) => set("title", event.target.value)} />
        </FormField>
        <FormField group label={t("photo")} error={fieldError("photoUrl")}>
          {draft.photoUrl ? (
            <div className="mb-3 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={draft.photoUrl} alt="" className="h-28 w-28 rounded-xl object-cover" />
              <button type="button" className={quietButton} onClick={() => set("photoUrl", "")}>
                {t("removePhoto")}
              </button>
            </div>
          ) : null}
          <PhotoInput maxFiles={1} disabled={busy} onAdd={(url) => set("photoUrl", url)} />
        </FormField>
        <FormField label={t("text")} error={fieldError("text")}>
          <textarea className={`${shopInput} resize-y`} dir="auto" rows={6} maxLength={4000} value={draft.text} onChange={(event) => set("text", event.target.value)} />
        </FormField>
        {draft.contact
          ? contactFields.map(({ key, max }) => (
              <FormField key={key} label={t(`contact.${key}`)} hint={key === "instagram" ? t("contact.hint") : undefined} error={key === "instagram" ? fieldError("contact") : undefined}>
                <input className={shopInput} dir="auto" maxLength={max} value={draft.contact?.[key]} onChange={(event) => draft.contact && set("contact", { ...draft.contact, [key]: event.target.value })} />
              </FormField>
            ))
          : null}
        {ready === "delivery" ? (
          <>
            <p className={`${panel} text-[15px] text-soft`}>
              {t("deliveryHint")}{" "}
              <Link href={shippingPath} className="text-accent underline underline-offset-4">
                {t("deliveryLink")}
              </Link>
            </p>
            <FormField label={t("returns")}>
              <textarea className={`${shopInput} resize-y`} dir="auto" rows={4} maxLength={2000} value={draft.returns} onChange={(event) => set("returns", event.target.value)} />
            </FormField>
          </>
        ) : null}
        {ready === null || draft.table.length > 0 ? <TableField table={draft.table} error={fieldError("table")} onChange={(table) => set("table", table)} /> : null}
        {ready === "questions" || ready === null ? <QuestionsField items={draft.questions} error={fieldError("questions")} onChange={(questions) => set("questions", questions)} /> : null}
        <FormField label={t("button")} hint={t("buttonHint")} error={fieldError("button")}>
          <input className={shopInput} dir="auto" maxLength={40} value={draft.button.label} onChange={(event) => set("button", { ...draft.button, label: event.target.value })} />
        </FormField>
        <FormField label={t("buttonOpens")}>
          <select className={shopInput} value={draft.button.opens} onChange={(event) => set("button", { ...draft.button, opens: event.target.value })}>
            <option value="">{t("opens.nothing")}</option>
            <option value="products">{t("opens.products")}</option>
            <option value="whatsapp">{t("opens.whatsapp")}</option>
            {categories.map((category) => (
              <option key={category.slug} value={`c/${category.slug}`}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>
        <div className={`${panel} space-y-2`}>
          <Toggle label={t("shown")} hint={t("shownHint")} checked={draft.shown} onChange={(on) => set("shown", on)} />
          <Toggle label={t("inMenu")} checked={draft.inMenu} onChange={(on) => set("inMenu", on)} />
          <Toggle label={t("inFooter")} checked={draft.inFooter} onChange={(on) => set("inFooter", on)} />
        </div>
        <FormField label={t("seoTitle")} hint={t("seoTitleHint", { count: draft.seoTitle.length, max: 70 })}>
          <input className={shopInput} dir="auto" maxLength={70} value={draft.seoTitle} onChange={(event) => set("seoTitle", event.target.value)} />
        </FormField>
        <FormField label={t("seoDescription")} hint={t("seoDescriptionHint", { count: draft.seoDescription.length, max: 170 })}>
          <textarea className={`${shopInput} resize-y`} dir="auto" rows={3} maxLength={170} value={draft.seoDescription} onChange={(event) => set("seoDescription", event.target.value)} />
        </FormField>
        <FormField group label={t("googleShows")}>
          <SearchPreview
            url={`${store.url}/${address}`}
            title={draft.seoTitle.trim() || `${draft.title.trim() || t("title")} · ${store.name}`}
            description={draft.seoDescription.trim() || draft.text.trim() || draft.title}
          />
        </FormField>
        <SaveStatusBar busy={busy} done={done} error={error} />
        {slug !== null && ready === null ? (
          <button type="button" disabled={busy} onClick={() => setAsking(true)} className={buttonClass("danger", "lg", "w-full text-base!")}>
            {t("delete")}
          </button>
        ) : null}
      </div>
      <LivePage page={shown} contact={draft.contact} />
      {asking ? (
        <ConfirmDialog
          danger
          busy={busy}
          title={t("deleteTitle", { title: page.title })}
          description={t("deleteBody")}
          confirmLabel={t("delete")}
          cancelLabel={common("cancel")}
          onCancel={() => setAsking(false)}
          onConfirm={() => void send(path, "DELETE", undefined, storePagesPath).then((gone) => (gone ? undefined : setAsking(false)))}
        />
      ) : null}
    </form>
  );
}
