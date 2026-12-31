// Points the way the language reads.
export function Arrow({ down = false }: { down?: boolean }) {
  return (
    <span aria-hidden className={down ? "inline-block" : "inline-block rtl:rotate-180"}>
      {down ? "↓" : "→"}
    </span>
  );
}
