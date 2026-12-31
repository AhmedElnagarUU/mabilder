import type { RefObject } from "react";
import { useTranslations } from "next-intl";

// A phone screen, drawn smaller so that a whole first screen fits above the controls.
export function LivePreview({ path, frame }: { path: string | null; frame: RefObject<HTMLIFrameElement | null> }) {
  const t = useTranslations("shop");

  return (
    <div
      dir="ltr"
      className="h-(--preview-height) w-[calc(390px*var(--preview-zoom))] shrink-0 overflow-hidden rounded-2xl border border-line bg-white/[0.04]"
    >
      {path ? (
        <iframe
          ref={frame}
          src={path}
          title={t("customize.preview")}
          className="h-[calc(var(--preview-height)/var(--preview-zoom))] w-[390px] origin-top-left scale-(--preview-zoom) border-0 bg-white"
        />
      ) : (
        <p className="grid h-full place-items-center p-4 text-center text-[15px] text-muted">{t("common.loading")}</p>
      )}
    </div>
  );
}
