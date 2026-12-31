// What a file really is, read from its first bytes: its name and the type a website gives it can be wrong.
import type { UploadContentType } from "./types";

export type PhotoFacts = { contentType: UploadContentType; width: number; height: number };

type Size = { width: number; height: number };

const PNG_START = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const NOT_SIZE_MARKERS = [0xc4, 0xc8, 0xcc];

function readPng(file: Buffer): Size | null {
  return file.length >= 24 ? { width: file.readUInt32BE(16), height: file.readUInt32BE(20) } : null;
}

// A JPG is a row of blocks; the one that starts the picture holds its size.
function readJpeg(file: Buffer): Size | null {
  let position = 2;

  while (position + 9 < file.length && file[position] === 0xff) {
    const marker = file[position + 1];

    if (marker >= 0xc0 && marker <= 0xcf && !NOT_SIZE_MARKERS.includes(marker)) {
      return { width: file.readUInt16BE(position + 7), height: file.readUInt16BE(position + 5) };
    }

    // 0xff can be repeated as filling before a marker.
    position += marker === 0xff ? 1 : 2 + file.readUInt16BE(position + 2);
  }

  return null;
}

function readWebp(file: Buffer): Size | null {
  if (file.length < 30) {
    return null;
  }

  switch (file.toString("latin1", 12, 16)) {
    case "VP8 ":
      return { width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff };
    case "VP8L": {
      const bits = file.readUInt32LE(21);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    case "VP8X":
      return { width: file.readUIntLE(24, 3) + 1, height: file.readUIntLE(27, 3) + 1 };
    default:
      return null;
  }
}

function readSize(file: Buffer): (Size & { contentType: UploadContentType }) | null {
  let found: [UploadContentType, Size | null] | null = null;

  if (file.subarray(0, 8).equals(PNG_START)) {
    found = ["image/png", readPng(file)];
  } else if (file[0] === 0xff && file[1] === 0xd8) {
    found = ["image/jpeg", readJpeg(file)];
  } else if (file.toString("latin1", 0, 4) === "RIFF" && file.toString("latin1", 8, 12) === "WEBP") {
    found = ["image/webp", readWebp(file)];
  }

  return found?.[1] ? { contentType: found[0], ...found[1] } : null;
}

// null when it is not a JPG, PNG or WebP.
export function readPhoto(file: Buffer): PhotoFacts | null {
  const facts = readSize(file);
  return facts && facts.width > 0 && facts.height > 0 ? facts : null;
}
