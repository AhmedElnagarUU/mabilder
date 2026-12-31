"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ImageUploadButton } from "@/features/uploads/components/image-upload-button";
import { isSafeImageUrl } from "@/features/static-site-generator/content/html";
import { secondaryButton, shopInput } from "./styles";

function isImageLink(value: string): boolean {
  return /^https?:\/\//.test(value) && isSafeImageUrl(value);
}

// Upload from the phone, or paste a link when uploads are unavailable.
export function PhotoInput({
  maxFiles,
  disabled,
  onAdd,
}: {
  maxFiles: number;
  disabled: boolean;
  onAdd: (url: string) => void;
}) {
  const t = useTranslations("shop.photos");
  const [link, setLink] = useState("");

  function addLink(): void {
    if (isImageLink(link.trim())) {
      onAdd(link.trim());
      setLink("");
    }
  }

  return (
    <div className="space-y-3">
      <ImageUploadButton
        slotId="products"
        multiple={maxFiles > 1}
        maxFiles={maxFiles}
        onUploaded={onAdd}
        disabled={disabled}
        className="[&>button]:h-[52px] [&>button]:w-full [&>button]:text-base"
      />
      <div className="flex items-center gap-2">
        <input
          type="url"
          dir="ltr"
          className={shopInput}
          value={link}
          placeholder={t("linkPlaceholder")}
          aria-label={t("linkLabel")}
          onChange={(event) => setLink(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addLink();
            }
          }}
        />
        <button
          type="button"
          disabled={disabled || !isImageLink(link.trim())}
          onClick={addLink}
          className={`${secondaryButton} shrink-0`}
        >
          {t("add")}
        </button>
      </div>
    </div>
  );
}
