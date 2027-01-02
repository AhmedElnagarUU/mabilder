// Reads the size of a photo in the browser.
import type { PhotoFacts } from "@/features/stores/best-styles";
import { likelyOwnPhotoPath } from "@/features/uploads/own-photo";

const WAIT_MS = 15_000;

function openPhoto(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    setTimeout(() => resolve(null), WAIT_MS);
    image.onload = () => resolve(image.naturalWidth > 0 ? image : null);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}

export async function measurePhoto(url: string): Promise<PhotoFacts | null> {
  const ownPath = likelyOwnPhotoPath(url);
  const image = (ownPath && (await openPhoto(ownPath))) || (await openPhoto(url));

  return image && { width: image.naturalWidth, height: image.naturalHeight, plain: null };
}
