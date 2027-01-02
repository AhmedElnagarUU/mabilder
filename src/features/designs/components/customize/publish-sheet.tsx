"use client";

import { useRef, useState, type RefObject } from "react";
import { useTranslations } from "next-intl";
import { ErrorMessage } from "@/features/shop/components/error-message";
import { SidePanel } from "@/features/shop/components/side-panel";
import { primaryButton, quietButton, secondaryButton } from "@/features/shop/components/styles";
import type { ErrorCode } from "@/features/shop/request";
import { Link } from "@/shared/i18n/navigation";
import { livePreviewPath } from "@/features/store-pages/live-preview";
import { themePreviewPath } from "../../theme-choice";
import type { OwnContent } from "../../types";
import { usePreview } from "./use-preview";

const WIDTH = 390;
const HEIGHT = 700;
const SCALE = 0.32;

function Small({ frame, path, label, marked = false }: { frame?: RefObject<HTMLIFrameElement | null>; path: string; label: string; marked?: boolean }) {
  return (
    <figure className="space-y-2 text-center">
      <div className={`overflow-hidden rounded-2xl border-2 bg-white ${marked ? "border-accent" : "border-line"}`} style={{ width: WIDTH * SCALE + 4, height: HEIGHT * SCALE + 4 }}>
        <iframe ref={frame} src={path} title={label} inert tabIndex={-1} className="pointer-events-none origin-top-left border-0 rtl:origin-top-right" style={{ width: WIDTH, height: HEIGHT, transform: `scale(${SCALE})` }} />
      </div>
      <figcaption className={`text-[15px] ${marked ? "text-accent" : "text-muted"}`}>{label}</figcaption>
    </figure>
  );
}

function NewLook({ content }: { content: OwnContent | null }) {
  const t = useTranslations("shop.customize.publish");
  const frame = useRef<HTMLIFrameElement>(null);
  usePreview(frame, content);

  return <Small frame={frame} path={livePreviewPath} label={t("new")} marked />;
}

function Done({ open, storeUrl, onClose }: { open: boolean; storeUrl: string; onClose: () => void }) {
  const t = useTranslations("shop.customize.publish");

  return (
    <div className="space-y-4">
      <p role="status" className="text-base text-ink">{t(open ? "doneOpen" : "doneClosed")}</p>
      {open ? (
        <a href={storeUrl} target="_blank" rel="noopener noreferrer" className={`${primaryButton} w-full`}>
          {t("view")}
        </a>
      ) : (
        <Link href="/shop" className={`${primaryButton} w-full`}>
          {t("goOpen")}
        </Link>
      )}
      <button type="button" onClick={onClose} className={`${secondaryButton} w-full`}>
        {t("keep")}
      </button>
      <Link href="/shop/designs" className={`${quietButton} w-full`}>
        {t("earlier")}
      </Link>
    </div>
  );
}

// Now and new next to each other. Nothing reaches the customers before Publish is pressed here.
export function PublishSheet({
  content, open, storeUrl, failure, onPublish, onClose,
}: {
  content: OwnContent | null;
  // Is the store open to customers.
  open: boolean;
  storeUrl: string;
  failure: ErrorCode | null;
  onPublish: () => Promise<boolean>;
  onClose: () => void;
}) {
  const t = useTranslations("shop.customize.publish");
  const [state, setState] = useState<"asking" | "busy" | "done">("asking");

  async function publish(): Promise<void> {
    setState("busy");
    setState((await onPublish()) ? "done" : "asking");
  }

  return (
    <SidePanel title={t(state === "done" ? "doneTitle" : "title")} closeLabel={t("close")} onClose={onClose}>
      {state === "done" ? (
        <Done open={open} storeUrl={storeUrl} onClose={onClose} />
      ) : (
        <div className="space-y-5">
          <p className="text-[15px] text-muted">{t(open ? "bodyOpen" : "bodyClosed")}</p>
          <div className="flex justify-center gap-4">
            <Small path={themePreviewPath("now")} label={t("now")} />
            <NewLook content={content} />
          </div>
          <ErrorMessage code={failure} />
          <button type="button" disabled={state === "busy"} onClick={() => void publish()} className={`${primaryButton} w-full`}>
            {t(state === "busy" ? "publishing" : "yes")}
          </button>
          <button type="button" disabled={state === "busy"} onClick={onClose} className={`${quietButton} w-full`}>
            {t("keep")}
          </button>
        </div>
      )}
    </SidePanel>
  );
}
