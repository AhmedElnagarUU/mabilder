import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSiteDirectory } from "./site-paths";

export type GeneratedFile = {
  content: string;
  contentType: string;
};

const contentTypes: Record<string, string> = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
};

// The css and js of a theme: no customer data. Sandboxed previews load them without cookies.
// A plain file name only: an encoded "../" in a segment must not reach the pages.
export function isThemeFile(file: string[]): boolean {
  return file.length === 2 && file[0] === "assets" && /^[\w-]+\.(css|js)$/.test(file[1]);
}

export async function readGeneratedFile(
  siteId: string,
  segments: string[],
): Promise<GeneratedFile | null> {
  let root: string;

  try {
    root = getSiteDirectory(siteId);
  } catch {
    return null;
  }

  const filePath = path.resolve(root, ...segments);

  if (!filePath.startsWith(`${root}${path.sep}`)) {
    return null;
  }

  try {
    return {
      content: await readFile(filePath, "utf8"),
      contentType:
        contentTypes[path.extname(filePath)] ?? "application/octet-stream",
    };
  } catch {
    return null;
  }
}
