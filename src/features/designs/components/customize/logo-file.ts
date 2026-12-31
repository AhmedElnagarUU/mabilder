// Makes a logo file ready in the browser: small, still see-through, without empty edges, and measured.
import { drawSmaller } from "../../../uploads/shrink-image";
import type { StoreLogo } from "../../../stores/logo";

const MAX_SIDE = 900;
const MIN_ALPHA = 24;

export type LogoFacts = Pick<StoreLogo, "width" | "height" | "color">;

type Pixels = { data: ArrayLike<number>; width: number; height: number };
type Box = { left: number; top: number; width: number; height: number };

// The drawn area and its average colour. A logo with a background of its own has no colour to check.
export function readPixels({ data, width, height }: Pixels): { box: Box; color: string | null } {
  let [left, top, right, bottom, drawn] = [width, height, -1, -1, 0];
  const sum = [0, 0, 0];

  for (let index = 0; index < width * height; index++) {
    if (data[index * 4 + 3] < MIN_ALPHA) {
      continue;
    }

    const [x, y] = [index % width, Math.floor(index / width)];
    [left, top, right, bottom] = [Math.min(left, x), Math.min(top, y), Math.max(right, x), Math.max(bottom, y)];
    drawn++;
    sum.forEach((_, channel) => (sum[channel] += data[index * 4 + channel]));
  }

  if (drawn === 0) {
    return { box: { left: 0, top: 0, width, height }, color: null };
  }

  const box = { left, top, width: right - left + 1, height: bottom - top + 1 };
  const seeThrough = drawn < box.width * box.height * 0.97;
  const color = `#${sum.map((total) => Math.round(total / drawn).toString(16).padStart(2, "0")).join("")}`;

  return { box, color: seeThrough ? color : null };
}

function crop(canvas: HTMLCanvasElement, box: Box): HTMLCanvasElement {
  const cropped = document.createElement("canvas");
  cropped.width = box.width;
  cropped.height = box.height;
  cropped.getContext("2d")?.drawImage(canvas, -box.left, -box.top);
  return cropped;
}

function encode(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    // A browser that cannot write WebP gives a PNG, which is see-through too.
    canvas.toBlob(resolve, "image/webp", 0.92);
  });
}

export async function prepareLogo(file: File): Promise<{ file: File; facts: LogoFacts | null }> {
  try {
    const canvas = await drawSmaller(file, MAX_SIDE);
    const context = canvas.getContext("2d");

    if (!context) {
      return { file, facts: null };
    }

    const { box, color } = readPixels(context.getImageData(0, 0, canvas.width, canvas.height));
    const blob = await encode(crop(canvas, box));

    return blob
      ? { file: new File([blob], file.name, { type: blob.type }), facts: { width: box.width, height: box.height, color } }
      : { file, facts: null };
  } catch {
    // The upload explains what is wrong with a file that cannot be opened.
    return { file, facts: null };
  }
}

export function measureLink(url: string): Promise<LogoFacts | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth > 0 ? { width: image.naturalWidth, height: image.naturalHeight, color: null } : null);
    image.onerror = () => resolve(null);
    image.src = url;
  });
}
