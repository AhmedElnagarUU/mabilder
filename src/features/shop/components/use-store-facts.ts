import { useEffect, useState } from "react";
import type { Showcase } from "@/features/products/service";
import type { PhotoFacts, StoreFacts } from "@/features/stores/best-styles";
import { measurePhoto } from "../measure-photo";

type Measured = { url: string; facts: PhotoFacts | null };

// undefined while the photo is being read.
function usePhotoFacts(url: string | null): PhotoFacts | null | undefined {
  const [measured, setMeasured] = useState<Measured | null>(null);

  useEffect(() => {
    let outdated = false;

    if (url) {
      void measurePhoto(url).then((facts) => {
        if (!outdated) {
          setMeasured({ url, facts });
        }
      });
    }

    return () => {
      outdated = true;
    };
  }, [url]);

  return !url ? null : measured?.url === url ? measured.facts : undefined;
}

// What the best looks are chosen by. null while the photos are being read.
export function useStoreFacts(coverUrl: string, showcase: Showcase): StoreFacts | null {
  const cover = usePhotoFacts(coverUrl || null);
  const productPhoto = usePhotoFacts(showcase.photo);

  return cover === undefined || productPhoto === undefined
    ? null
    : { cover: cover ?? (coverUrl ? "unknown" : null), productPhoto, productCount: showcase.count };
}
