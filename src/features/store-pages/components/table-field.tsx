"use client";

import { useTranslations } from "next-intl";
import { FormField } from "@/features/shop/components/form-field";
import { quietButton, secondaryButton, shopInput } from "@/features/shop/components/styles";
import { Icon } from "@/shared/ui/icon";
import { addColumn, addRow, removeLastColumn, removeRow, setCell, type Table } from "../table-edit";
import { MAX_COLUMNS, MAX_ROWS } from "../types";

export function TableField({ table, error, onChange }: { table: Table; error?: string; onChange: (table: Table) => void }) {
  const t = useTranslations("shop.storePages");

  if (table.length === 0) {
    return (
      <button type="button" className={`${secondaryButton} w-full`} onClick={() => onChange([["", ""], ["", ""]])}>
        {t("addTable")}
      </button>
    );
  }

  return (
    <FormField group label={t("table")} hint={t("tableHint")} error={error}>
      <div className="space-y-2 overflow-x-auto p-1">
        {table.map((cells, row) => (
          <div key={row} className="flex items-center gap-2">
            {cells.map((cell, column) => (
              <input
                key={column}
                className={`${shopInput} min-w-24 ${row === 0 ? "font-semibold" : ""}`}
                dir="auto"
                maxLength={60}
                value={cell}
                aria-label={row === 0 ? t("columnName", { column: column + 1 }) : t("cell", { row, column: column + 1 })}
                onChange={(event) => onChange(setCell(table, row, column, event.target.value))}
              />
            ))}
            {row === 0 ? (
              <span className="w-11 shrink-0" />
            ) : (
              <button
                type="button"
                aria-label={t("removeRow", { row })}
                onClick={() => onChange(removeRow(table, row))}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-muted outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
              >
                <Icon name="trash" className="h-5 w-5" />
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {table.length < MAX_ROWS ? (
          <button type="button" className={quietButton} onClick={() => onChange(addRow(table))}>
            {t("addRow")}
          </button>
        ) : null}
        {table[0].length < MAX_COLUMNS ? (
          <button type="button" className={quietButton} onClick={() => onChange(addColumn(table))}>
            {t("addColumn")}
          </button>
        ) : null}
        {table[0].length > 1 ? (
          <button type="button" className={quietButton} onClick={() => onChange(removeLastColumn(table))}>
            {t("removeColumn")}
          </button>
        ) : null}
      </div>
    </FormField>
  );
}
