// What a colour looks like, for the rules about looks. Colours are "#rrggbb".

export type Hsl = { hue: number; saturation: number; lightness: number };

function channels(hex: string): number[] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}

export function toHsl(hex: string): Hsl {
  const [red, green, blue] = channels(hex).map((value) => value / 255);
  const high = Math.max(red, green, blue);
  const spread = high - Math.min(red, green, blue);
  const lightness = high - spread / 2;

  if (spread === 0) {
    return { hue: 0, saturation: 0, lightness };
  }

  const sector =
    high === red ? ((green - blue) / spread + 6) % 6 : high === green ? (blue - red) / spread + 2 : (red - green) / spread + 4;

  return { hue: sector * 60, saturation: spread / (1 - Math.abs(2 * lightness - 1)), lightness };
}

export function colorDistance(first: string, second: string): number {
  const other = channels(second);
  return Math.hypot(...channels(first).map((value, index) => value - other[index]));
}

// Two greys count as the same hue; a grey and a colour do not.
export function hueDistance(first: string, second: string): number {
  const [one, two] = [toHsl(first), toHsl(second)];
  const greys = [one, two].filter((color) => color.saturation < 0.15).length;

  if (greys > 0) {
    return greys === 2 ? 0 : 180;
  }

  const difference = Math.abs(one.hue - two.hue);
  return Math.min(difference, 360 - difference);
}
