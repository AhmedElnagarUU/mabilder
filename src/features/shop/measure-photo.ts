// Reads the size of a photo in the browser, and whether its background is plain.
import type { PhotoFacts } from "@/features/stores/best-styles";
import { hasPlainBackground } from "@/features/stores/plain-background";
import { likelyOwnPhotoPath } from "@/features/uploads/own-photo";

const SMALL_COPY = 64;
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

// null for a photo on another site: the browser shows it, but does not let us read its colours.
function readBackground(image: HTMLImageElement): boolean | null {
  const canvas = document.createElement("canvas");
  canvas.width = SMALL_COPY;
  canvas.height = Math.max(1, Math.round((SMALL_COPY * image.naturalHeight) / image.naturalWidth));
  const context = canvas.getContext("2d");

  try {
    context?.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context?.getImageData(0, 0, canvas.width, canvas.height);
    return pixels ? hasPlainBackground(pixels) : null;
  } catch {
    return null;
  }
}

export async function measurePhoto(url: string): Promise<PhotoFacts | null> {
  const ownPath = likelyOwnPhotoPath(url);
  const image = (ownPath && (await openPhoto(ownPath))) || (await openPhoto(url));

  return image && { width: image.naturalWidth, height: image.naturalHeight, plain: readBackground(image) };
}
