"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ImageUploadButton } from "@/features/uploads/components/image-upload-button";
import { isSafeImageUrl } from "@/shared/html";
import { opensAsPhoto } from "../opens-as-photo";
import { secondaryButton, shopInput } from "./styles";

function isImageLink(value: string): boolean {
  return /^https?:\/\//.test(value) && isSafeImageUrl(value);
}

// Upload from the phone, or paste a link when uploads are unavailable.
export function PhotoInput({
  maxFiles,
  disabled,
  onAdd,
  prepare,
}: {
  maxFiles: number;
  disabled: boolean;
  onAdd: (url: string) => void;
  prepare?: (file: File) => Promise<File>;
}) {
  const t = useTranslations("shop.photos");
  const [link, setLink] = useState("");
  const [state, setState] = useState<"idle" | "checking" | "not_a_photo">("idle");

  async function addLink(): Promise<void> {
    const url = link.trim();

    if (!isImageLink(url) || state === "checking") {
      return;
    }

    setState("checking");

    if (await opensAsPhoto(url)) {
      onAdd(url);
      setLink("");
      setState("idle");
    } else {
      setState("not_a_photo");
    }
  }

  return (
    <div className="space-y-3">
      <ImageUploadButton
        slotId="products"
        multiple={maxFiles > 1}
        maxFiles={maxFiles}
        onUploaded={onAdd}
        prepare={prepare}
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
          readOnly={state === "checking"}
          onChange={(event) => {
            setLink(event.target.value);
            setState("idle");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              void addLink();
            }
          }}
        />
        <button
          type="button"
          disabled={disabled || state === "checking" || !isImageLink(link.trim())}
          onClick={() => void addLink()}
          className={`${secondaryButton} shrink-0`}
        >
          {state === "checking" ? t("checking") : t("add")}
        </button>
      </div>
      {state === "not_a_photo" ? (
        <p role="alert" className="text-[15px] text-danger">
          {t("notAPhoto")}
        </p>
      ) : null}
    </div>
  );
}
