import { useEffect, useState } from "react";
import { isSmallCover } from "@/features/stores/best-styles";
import { measurePhoto } from "../measure-photo";

// Whether the seller's main photo is too small to look sharp. false until it is measured.
export function useSmallCover(coverUrl: string | null): boolean {
  const [smallUrl, setSmallUrl] = useState<string | null>(null);

  useEffect(() => {
    let outdated = false;

    if (coverUrl) {
      void measurePhoto(coverUrl).then((facts) => {
        if (!outdated) {
          setSmallUrl(isSmallCover(facts) ? coverUrl : null);
        }
      });
    }

    return () => {
      outdated = true;
    };
  }, [coverUrl]);

  return coverUrl !== null && smallUrl === coverUrl;
}
