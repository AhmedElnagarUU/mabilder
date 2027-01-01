// The address inside the app of a photo in our own bucket. Next's image tool may open only these addresses
// (images.localPatterns in next.config.ts), so nobody can use it for photos of other sites.
const OWN_KEY = /^(stores|owners)\/([0-9a-f]{24})\/products\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/;
// In the address, in front of the folder of a seller without a store.
const OWNER_MARK = "owner-";

export const OWN_PHOTOS = "/api/photos/";

function toPath(key: string): string | null {
  const [, folder, id, file] = OWN_KEY.exec(key) ?? [];
  return id ? `${OWN_PHOTOS}${folder === "owners" ? OWNER_MARK : ""}${id}/${file}` : null;
}

// For a browser, which does not know the bucket's address: it only tries this, and the photo may not be there.
export function likelyOwnPhotoPath(url: string): string | null {
  return toPath(url.split("/").slice(-4).join("/"));
}

export function ownPhotoKey(folderId: string, file: string): string | null {
  const folder = folderId.startsWith(OWNER_MARK) ? `owners/${folderId.slice(OWNER_MARK.length)}` : `stores/${folderId}`;
  const key = `${folder}/products/${file}`;
  return OWN_KEY.test(key) ? key : null;
}

// null for a photo on another site, and for every photo when the bucket's address is not set.
export function ownPhotoPath(url: string, publicBaseUrl = process.env.S3_PUBLIC_BASE_URL): string | null {
  const base = publicBaseUrl && `${publicBaseUrl.replace(/\/+$/, "")}/`;
  return base && url.startsWith(base) ? toPath(url.slice(base.length)) : null;
}
