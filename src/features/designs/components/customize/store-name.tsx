import type { StoreDesign } from "@/features/stores/design";
import { fontPairs } from "@/features/storefront/styles/fonts";

// The name of the store in the letters of a design.
export function StoreName({ fonts, name }: { fonts: StoreDesign["fonts"]; name: string }) {
  const pair = fontPairs[fonts];

  return (
    <span className={`${pair.className} block max-w-full truncate`} dir="auto">
      <span
        style={{
          fontFamily: pair.display,
          fontWeight: pair.weight,
          fontStretch: pair.stretch,
          fontSize: `${1.35 * pair.scale}rem`,
          textTransform: pair.upper ? "uppercase" : undefined,
        }}
      >
        {name}
      </span>
    </span>
  );
}
