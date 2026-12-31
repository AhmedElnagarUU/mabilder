"use client";

import { useTranslations } from "next-intl";
import { MAX_PRODUCT_PHOTOS } from "@/features/products/types";
import { buttonClass } from "@/shared/ui/button";
import { Icon } from "@/shared/ui/icon";
import { PhotoInput } from "./photo-input";

const toolButton = buttonClass("secondary", "md", "h-11 flex-1 px-0");

function movePhoto(photos: string[], from: number, to: number): string[] {
  const next = [...photos];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function ProductPhotos({
  photos,
  disabled,
  onChange,
}: {
  photos: string[];
  disabled: boolean;
  onChange: (update: (photos: string[]) => string[]) => void;
}) {
  const t = useTranslations("shop.photos");

  return (
    <div className="space-y-3">
      {photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {photos.map((url, index) => (
            <li key={`${url}-${index}`} className="space-y-1.5">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt="" className="aspect-square w-full rounded-xl object-cover" />
                {index === 0 ? (
                  <span className="absolute start-2 top-2 rounded-full bg-accent px-2.5 py-1 text-[13px] font-medium text-[#04211f]">
                    {t("main")}
                  </span>
                ) : null}
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  disabled={disabled || index === 0}
                  onClick={() => onChange((current) => movePhoto(current, index, index - 1))}
                  aria-label={t("moveEarlier")}
                  className={toolButton}
                >
                  <Icon name="arrow" className="h-5 w-5 rotate-180 rtl:rotate-0" />
                </button>
                <button
                  type="button"
                  disabled={disabled || index === photos.length - 1}
                  onClick={() => onChange((current) => movePhoto(current, index, index + 1))}
                  aria-label={t("moveLater")}
                  className={toolButton}
                >
                  <Icon name="arrow" className="h-5 w-5 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange((current) => current.filter((_url, position) => position !== index))}
                  aria-label={t("remove")}
                  className={buttonClass("danger", "md", "h-11 flex-1 px-0")}
                >
                  <Icon name="trash" className="h-5 w-5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {photos.length < MAX_PRODUCT_PHOTOS ? (
        <PhotoInput
          maxFiles={MAX_PRODUCT_PHOTOS - photos.length}
          disabled={disabled}
          onAdd={(url) => onChange((current) => [...current, url].slice(0, MAX_PRODUCT_PHOTOS))}
        />
      ) : (
        <p className="text-[15px] text-warn">{t("full", { max: MAX_PRODUCT_PHOTOS })}</p>
      )}
    </div>
  );
}
