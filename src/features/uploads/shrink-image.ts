import type { UploadSlotId } from "./types";

const QUALITY = 0.82;

// Payment screenshots stay larger so the small text on them can be read.
const maxSideBySlot: Record<UploadSlotId, number> = { products: 1600, payments: 2400 };

export type ImageSize = { width: number; height: number };

export function fitInside({ width, height }: ImageSize, maxSide: number): ImageSize {
  const scale = Math.min(1, maxSide / Math.max(width, height));

  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export async function drawSmaller(file: File, maxSide: number): Promise<HTMLCanvasElement> {
  const photo = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  const size = fitInside(photo, maxSide);

  canvas.width = size.width;
  canvas.height = size.height;

  if (context) {
    context.imageSmoothingQuality = "high";
    context.drawImage(photo, 0, 0, size.width, size.height);
  }

  photo.close();

  if (!context) {
    throw new Error("Canvas is not available.");
  }

  return canvas;
}

function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

// JPG has no transparency: without this, see-through parts turn black.
function addWhiteBackground(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext("2d");

  if (context) {
    context.globalCompositeOperation = "destination-over";
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
}

// A browser that cannot write WebP (Safari) returns a PNG instead, so the type is checked.
async function encodeSmallest(canvas: HTMLCanvasElement): Promise<Blob | null> {
  const webp = await encode(canvas, "image/webp");

  if (webp?.type === "image/webp") {
    return webp;
  }

  addWhiteBackground(canvas);
  return encode(canvas, "image/jpeg");
}

async function shrinkOrKeep(file: File, maxSide: number): Promise<Blob> {
  try {
    const smaller = await encodeSmallest(await drawSmaller(file, maxSide));
    return smaller && smaller.size < file.size ? smaller : file;
  } catch {
    return file;
  }
}

let previous: Promise<unknown> = Promise.resolve();

// One photo at a time: opening many large photos together can use up a phone's memory.
export function shrinkImage(slotId: UploadSlotId, file: File): Promise<Blob> {
  const current = previous.then(() => shrinkOrKeep(file, maxSideBySlot[slotId]));
  previous = current;
  return current;
}
