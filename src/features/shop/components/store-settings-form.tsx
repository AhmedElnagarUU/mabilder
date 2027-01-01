"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import type { Showcase } from "@/features/products/service";
import { storeUrl } from "@/features/stores/store-url";
import type { Store } from "@/features/stores/types";
import { useRouter } from "@/shared/i18n/navigation";
import { sendRequest, type ErrorCode } from "../request";
import { readSettingsDraft, toSettingsDraft, type SettingsDraft } from "../settings-draft";
import { ClosedNotice } from "./closed-notice";
import { DetailSettings } from "./detail-settings";
import { ErrorMessage } from "./error-message";
import { LookSettings } from "./look-settings";
import { SaveBar } from "./save-bar";
import { ShareLink } from "./share-link";
import { panel, primaryButton } from "./styles";
import { Toggle } from "./toggle";

type Failure = { from: "publish" | "save"; code: ErrorCode };

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-5">
      <h2 className="border-t border-line-soft pt-5 text-lg font-medium text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function StoreSettingsForm({ initialStore, showcase }: { initialStore: Store; showcase: Showcase }) {
  const t = useTranslations("shop.settings");
  const common = useTranslations("shop");
  const router = useRouter();
  const [store, setStore] = useState(initialStore);
  const [draft, setDraft] = useState(() => toSettingsDraft(initialStore));
  const [invalid, setInvalid] = useState<string[]>([]);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  function set<Key extends keyof SettingsDraft>(key: Key, value: SettingsDraft[Key]): void {
    setSaved(false);
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function fieldError(field: keyof SettingsDraft): string | undefined {
    return invalid.includes(field) ? common(`fieldErrors.${field}`) : undefined;
  }

  async function patch(from: Failure["from"], changes: object): Promise<Store | null> {
    setBusy(true);
    setFailure(null);
    const result = await sendRequest<{ store: Store }>("/api/store", "PATCH", changes);
    setBusy(false);

    if (!result.ok) {
      setFailure({ from, code: result.code });
      const slugFailed = result.code === "slug_taken" || result.code === "slug_reserved";
      setInvalid(slugFailed ? ["slug"] : result.fields);
      return null;
    }

    setStore(result.data.store);
    router.refresh();
    return result.data.store;
  }

  // Publishing keeps the unsaved text in the form.
  async function setPublished(published: boolean): Promise<void> {
    await patch("publish", { published });
  }

  // Saving the ready style is what ends a design.
  async function leaveDesign(): Promise<void> {
    await patch("save", { style: store.style });
  }

  async function save(event: FormEvent): Promise<void> {
    event.preventDefault();
    const read = readSettingsDraft(store, draft);

    if (!read.ok) {
      setInvalid(read.fields);
      setFailure({ from: "save", code: "invalid_request" });
      return;
    }

    setInvalid([]);

    if (Object.keys(read.changes).length === 0) {
      setSaved(true);
      return;
    }

    const updated = await patch("save", read.changes);

    if (updated) {
      setDraft(toSettingsDraft(updated));
      setSaved(true);
    }
  }

  return (
    <div className="space-y-6">
      {store.closedReason ? (
        <ClosedNotice reason={store.closedReason} />
      ) : (
        <section className={`${panel} space-y-4`}>
          <Toggle
            label={t("published")}
            hint={store.published ? t("publishedOn") : t("publishedOff")}
            checked={store.published}
            disabled={busy}
            onChange={(published) => void setPublished(published)}
          />
          <ErrorMessage code={failure?.from === "publish" ? failure.code : null} />
          <ShareLink url={storeUrl(store.slug)} storeName={store.name} />
        </section>
      )}

      <form onSubmit={(event) => void save(event)} noValidate className="space-y-6">
        <Section title={t("look")}>
          <LookSettings
            draft={draft}
            set={set}
            fieldError={fieldError}
            designName={store.design?.name ?? null}
            busy={busy}
            onLeaveDesign={leaveDesign}
            showcase={showcase}
          />
        </Section>
        <Section title={t("details")}>
          <DetailSettings draft={draft} set={set} fieldError={fieldError} currency={store.currency} />
        </Section>
        <SaveBar>
          <ErrorMessage code={failure?.from === "save" ? failure.code : null} />
          <p aria-live="polite" className="text-center text-[15px] text-ok empty:hidden">
            {saved ? common("common.saved") : ""}
          </p>
          <button type="submit" disabled={busy} className={`${primaryButton} w-full`}>
            {busy ? common("common.saving") : common("common.save")}
          </button>
        </SaveBar>
      </form>
    </div>
  );
}
