"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { SidePanel } from "@/features/shop/components/side-panel";
import { primaryButton } from "@/features/shop/components/styles";
import { Link, useRouter } from "@/shared/i18n/navigation";
import { buttonClass } from "@/shared/ui/button";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { Icon } from "@/shared/ui/icon";
import { MAX_PAGES, type LandingPage } from "../types";
import type { MessagesByLocale } from "./page-canvas";
import { PageCard, type CardProblem } from "./page-card";
import { sendPageRequest } from "./page-request";
import { TemplateGallery } from "./template-gallery";

// No page yet: what this is, and the templates to start from.
function FirstPage({ messages }: { messages: MessagesByLocale }) {
  const t = useTranslations("shop.pages");
  const router = useRouter();

  return (
    <div className="space-y-6">
      <p className="max-w-2xl text-base text-soft">{t("empty")}</p>
      <h2 className="text-lg font-medium text-ink">{t("create.chooseTemplate")}</h2>
      <TemplateGallery messages={messages} onUse={(template) => router.push(`/shop/pages/new?template=${template}`)} />
    </div>
  );
}

// At the limit, the seller makes room here instead of meeting an error later.
function LimitPanel({ pages, onDelete, onClose }: { pages: LandingPage[]; onDelete: (page: LandingPage) => void; onClose: () => void }) {
  const t = useTranslations("shop.pages");
  const common = useTranslations("shop.common");

  return (
    <SidePanel title={t("limit.title")} closeLabel={common("close")} onClose={onClose}>
      <p className="text-[15px] text-soft">{t("limit.body", { max: MAX_PAGES })}</p>
      <ul className="space-y-2">
        {pages.map((page) => (
          <li key={page.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
            <span dir="auto" className="min-w-0 break-words">{page.name}</span>
            <button type="button" aria-label={t("deleteNamed", { name: page.name })} onClick={() => onDelete(page)} className={buttonClass("danger", "md", "shrink-0 text-[15px]!")}>
              {t("delete")}
            </button>
          </li>
        ))}
      </ul>
    </SidePanel>
  );
}

export function PageList({ initialPages, messages }: { initialPages: LandingPage[]; messages: MessagesByLocale }) {
  const t = useTranslations("shop.pages");
  const common = useTranslations("shop.common");
  const router = useRouter();
  const [pages, setPages] = useState(initialPages);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<(CardProblem & { id: string }) | null>(null);
  const [deleting, setDeleting] = useState<LandingPage | null>(null);
  const [full, setFull] = useState(false);

  // Another tab or an assistant changed something: the list shows how it is now, under the message.
  async function readAgain(): Promise<void> {
    const result = await sendPageRequest<{ pages: LandingPage[] }>("/api/pages", "GET");

    if (result.ok) {
      setPages(result.data.pages);
    }
  }

  async function publish(page: LandingPage, published: boolean): Promise<void> {
    setBusy(true);
    setProblem(null);
    const result = await sendPageRequest<{ page: LandingPage }>(`/api/pages/${page.id}`, "PATCH", { published, version: page.version });

    if (result.ok) {
      setPages((current) => current.map((item) => (item.id === page.id ? result.data.page : item)));
      router.refresh();
    } else {
      setProblem({ id: page.id, code: result.code, missing: result.missing });

      if (result.code === "page_changed" || result.code === "page_not_found") {
        await readAgain();
      }
    }

    setBusy(false);
  }

  async function remove(page: LandingPage): Promise<void> {
    setBusy(true);
    setProblem(null);
    const result = await sendPageRequest(`/api/pages/${page.id}`, "DELETE");
    setBusy(false);
    setDeleting(null);

    // A page that is already gone is what the seller wanted.
    if (result.ok || result.code === "page_not_found") {
      setPages((current) => current.filter((item) => item.id !== page.id));
      router.refresh();
    } else {
      setProblem({ id: page.id, code: result.code, missing: [] });
    }
  }

  if (pages.length === 0) {
    return <FirstPage messages={messages} />;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-base text-soft">{t("used", { count: pages.length, max: MAX_PAGES })}</p>
        {pages.length < MAX_PAGES ? (
          <Link href="/shop/pages/new" className={primaryButton}>
            <Icon name="plus" className="h-5 w-5" />
            {t("new")}
          </Link>
        ) : (
          <button type="button" aria-haspopup="dialog" onClick={() => setFull(true)} className={primaryButton}>
            <Icon name="plus" className="h-5 w-5" />
            {t("new")}
          </button>
        )}
      </div>
      <ul className="space-y-3">
        {pages.map((page) => (
          <PageCard
            key={page.id}
            page={page}
            busy={busy}
            problem={problem?.id === page.id ? problem : null}
            onPublish={(published) => void publish(page, published)}
            onDelete={() => setDeleting(page)}
          />
        ))}
      </ul>
      {full ? (
        <LimitPanel
          pages={pages}
          onClose={() => setFull(false)}
          onDelete={(page) => {
            setFull(false);
            setDeleting(page);
          }}
        />
      ) : null}
      {deleting ? (
        <ConfirmDialog
          danger
          busy={busy}
          title={t("deleteAsk.title", { name: deleting.name })}
          description={t("deleteAsk.body")}
          confirmLabel={t("delete")}
          cancelLabel={common("cancel")}
          onCancel={() => setDeleting(null)}
          onConfirm={() => void remove(deleting)}
        />
      ) : null}
    </div>
  );
}
