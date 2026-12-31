import path from "node:path";

const siteIdPattern = /^[a-zA-Z0-9_-]+$/;

export function getSiteDirectory(siteId: string): string {
  if (!siteIdPattern.test(siteId)) {
    throw new Error("Invalid site id.");
  }

  return path.join(process.cwd(), "generated-sites", siteId);
}
