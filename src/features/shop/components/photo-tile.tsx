"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

// A pasted link can be a web page or a photo that was removed: customers would see an empty box.
export function PhotoTile({ url }: { url: string }) {
  const t = useTranslations("shop.photos");
  const [broken, setBroken] = useState(false);

  if (broken) {
    return (
      <p role="alert" className="grid aspect-square w-full place-items-center rounded-xl border border-danger/30 p-3 pt-10 text-center text-[14px] text-danger">
        {t("broken")}
      </p>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      // It may have failed before the page became interactive.
      ref={(image) => {
        if (image?.complete && image.naturalWidth === 0) {
          setBroken(true);
        }
      }}
      src={url}
      alt=""
      onError={() => setBroken(true)}
      className="aspect-square w-full rounded-xl object-cover"
    />
  );
}
