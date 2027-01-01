"use client";

import { useTranslations } from "next-intl";
import { themesPath } from "@/features/shop/store-path";
import type { StoreDesign } from "@/features/stores/design";
import type { Store } from "@/features/stores/types";
import { colorSetOf } from "./color-tool";
import { EditRow } from "./edit-row";
import type { Screen } from "./screen";

type Props = { store: Pick<Store, "style" | "design">; design: StoreDesign; photo: string; onOpen: (screen: Screen) => void };

// What changes the whole store at once.
export function StyleList({ store, design, photo, onOpen }: Props) {
  const t = useTranslations("shop.customize");
  const styles = useTranslations("shop.styles");
  const { background, ink, accent } = design.palette;
  const set = colorSetOf(design.palette);

  return (
    <ul className="space-y-2.5">
      <EditRow
        name={t("screens.theme")}
        value={t("values.inUse", { name: store.design?.name ?? styles(`${store.style}.name`) })}
        // eslint-disable-next-line @next/next/no-img-element
        picture={<img src={photo} alt="" className="h-full w-full object-cover" />}
        href={themesPath}
      />
      <EditRow
        name={t("screens.colors")}
        value={set ? t(`colors.names.${set}`) : t("colors.own")}
        picture={
          <span className="grid h-full w-full place-items-center bg-white/[0.07]">
            <span className="h-8 w-8 rounded-full border border-white/20" style={{ background: `conic-gradient(${ink} 33%, ${accent} 33% 66%, ${background} 66%)` }} />
          </span>
        }
        onOpen={() => onOpen({ name: "colors" })}
      />
      <EditRow
        name={t("screens.letters")}
        value={t(`letters.names.${design.fonts}`)}
        picture={<span className="grid h-full w-full place-items-center bg-white/[0.07] text-lg text-ink">Aa</span>}
        onOpen={() => onOpen({ name: "letters" })}
      />
    </ul>
  );
}
