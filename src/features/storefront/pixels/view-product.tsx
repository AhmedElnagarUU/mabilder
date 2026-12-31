"use client";

import { useEffect, useRef } from "react";
import { track } from "./track";

export function ViewProduct({ productId, price }: { productId: string; price: number }) {
  const seen = useRef<string | null>(null);

  useEffect(() => {
    if (seen.current !== productId) {
      seen.current = productId;
      track({ name: "view_product", amount: price, ids: [productId] });
    }
  }, [productId, price]);

  return null;
}
