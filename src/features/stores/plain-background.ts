// Whether a photo shows its subject on a plain background, read from the pixels along its edges.
// Meant for a small copy of the photo, about 64 pixels wide.
type Pixels = { data: ArrayLike<number>; width: number; height: number };
type Color = [number, number, number];

const EDGE = 0.08;
// How far a pixel may be from the usual colour of the edges, and from the pixel beside it.
const NEAR = 48;
const SMOOTH = 14;
const PLAIN_SHARE = 0.8;

function middle(values: number[]): number {
  return values.sort((first, second) => first - second)[Math.floor(values.length / 2)];
}

function distance(first: Color, second: Color): number {
  return Math.hypot(first[0] - second[0], first[1] - second[1], first[2] - second[2]);
}

export function hasPlainBackground({ data, width, height }: Pixels): boolean {
  const edge = Math.max(1, Math.round(Math.min(width, height) * EDGE));
  const colorAt = (index: number): Color => [data[index * 4], data[index * 4 + 1], data[index * 4 + 2]];
  const pixels: { color: Color; step: number }[] = [];

  for (let index = 0; index < width * height; index++) {
    const [x, y] = [index % width, Math.floor(index / width)];

    if (x < edge || y < edge || x >= width - edge || y >= height - edge) {
      const color = colorAt(index);
      pixels.push({ color, step: distance(color, colorAt(x > 0 ? index - 1 : index + 1)) });
    }
  }

  const usual: Color = [
    middle(pixels.map(({ color }) => color[0])), middle(pixels.map(({ color }) => color[1])), middle(pixels.map(({ color }) => color[2])),
  ];
  const plain = pixels.filter(({ color, step }) => step <= SMOOTH && distance(color, usual) <= NEAR);

  return plain.length >= pixels.length * PLAIN_SHARE;
}
