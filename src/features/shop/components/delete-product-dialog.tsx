"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { isDeleteWord } from "../delete-word";
import { FormField } from "./form-field";
import { secondaryButton, shopInput } from "./styles";

// Deleting cannot be undone, so the owner types the word first. Hiding is offered as the safe way.
export function DeleteProductDialog({
  busy,
  canHide,
  onCancel,
  onHide,
  onDelete,
}: {
  busy: boolean;
  canHide: boolean;
  onCancel: () => void;
  onHide: () => void;
  onDelete: () => void;
}) {
  const t = useTranslations("shop.form");
  const common = useTranslations("shop.common");
  const [typed, setTyped] = useState("");
  const word = t("deleteWord");

  return (
    <ConfirmDialog
      danger
      busy={busy}
      title={t("deleteTitle")}
      description={t("deleteBody")}
      confirmLabel={t("delete")}
      cancelLabel={common("cancel")}
      confirmDisabled={!isDeleteWord(typed, word)}
      onCancel={onCancel}
      onConfirm={onDelete}
    >
      <div className="mt-4 space-y-4">
        {canHide ? (
          <button type="button" disabled={busy} onClick={onHide} className={`${secondaryButton} w-full`}>
            {t("hideInstead")}
          </button>
        ) : null}
        <FormField label={t("deleteType", { word })}>
          <input
            className={shopInput}
            dir="auto"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            // Enter would send the product form.
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
              }
            }}
          />
        </FormField>
      </div>
    </ConfirmDialog>
  );
}
