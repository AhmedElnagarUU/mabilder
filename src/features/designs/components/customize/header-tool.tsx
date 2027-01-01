"use client";

import { useTranslations } from "next-intl";
import type { StoreDesign } from "@/features/stores/design";
import { StyleChoice } from "./style-choice";
import { HeaderPicture } from "./style-pictures";

const headers = ["classic", "overlay", "band", "centered", "boxed"] as const satisfies readonly StoreDesign["header"][];

// How the top of the store looks: where the name and the menu button stand.
export function HeaderTool({ design, photo, onChange }: { design: StoreDesign; photo: string; onChange: (design: StoreDesign) => void }) {
  const t = useTranslations("shop.customize.menu");
  const look = { palette: design.palette, photos: [photo] };

  return (
    <StyleChoice
      label={t("top")}
      names={headers}
      value={design.header}
      nameOf={(name) => t(`headers.${name}`)}
      picture={(name) => <HeaderPicture header={name} look={look} />}
      // Only this first screen has a photo behind the top of the store.
      allowed={(name) => name !== "overlay" || design.hero === "cover"}
      note={t("needsCover")}
      onPick={(header) => onChange({ ...design, header })}
    />
  );
}
