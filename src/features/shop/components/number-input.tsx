"use client";

import { useState } from "react";
import { dropLeadingZeros, isZero } from "../number-text";
import { shopInput } from "./styles";

// A 0 disappears while the owner is in the box, so it holds only what they type.
// A box that is left empty shows its number again.
export function NumberInput({
  value,
  suggested = false,
  inputMode,
  onChange,
}: {
  value: string;
  // The number is only our suggestion, so it disappears like a 0.
  suggested?: boolean;
  inputMode: "numeric" | "decimal";
  onChange: (value: string) => void;
}) {
  const [before, setBefore] = useState(value);
  const [cleared, setCleared] = useState(false);

  function handleFocus(): void {
    setBefore(value);
    setCleared(suggested || isZero(value));
  }

  function handleBlur(): void {
    setCleared(false);

    if (value.trim() === "") {
      onChange(before);
    }
  }

  return (
    <input
      className={shopInput}
      dir="ltr"
      inputMode={inputMode}
      value={cleared ? "" : value}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onChange={(event) => {
        setCleared(false);
        onChange(dropLeadingZeros(event.target.value));
      }}
    />
  );
}
