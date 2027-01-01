// The address inside the app of a photo in our own bucket. Next's image tool may open only these addresses
// (images.localPatterns in next.config.ts), so nobody can use it for photos of other sites.
const OWN_KEY = /^stores\/([0-9a-f]{24})\/products\/([0-9a-f-]{36}\.(?:jpg|png|webp))$/;

export const OWN_PHOTOS = "/api/photos/";

// For a browser, which does not know the bucket's address: it only tries this, and the photo may not be there.
export function likelyOwnPhotoPath(url: string): string | null {
  const [, storeId, file] = OWN_KEY.exec(url.split("/").slice(-4).join("/")) ?? [];
  return storeId ? `${OWN_PHOTOS}${storeId}/${file}` : null;
}

export function ownPhotoKey(storeId: string, file: string): string | null {
  const key = `stores/${storeId}/products/${file}`;
  return OWN_KEY.test(key) ? key : null;
}

// null for a photo on another site, and for every photo when the bucket's address is not set.
export function ownPhotoPath(url: string, publicBaseUrl = process.env.S3_PUBLIC_BASE_URL): string | null {
  const base = publicBaseUrl && `${publicBaseUrl.replace(/\/+$/, "")}/`;
  const [, storeId, file] = (base && url.startsWith(base) && OWN_KEY.exec(url.slice(base.length))) || [];

  return storeId ? `${OWN_PHOTOS}${storeId}/${file}` : null;
}
