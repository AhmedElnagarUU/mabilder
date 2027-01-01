import { randomUUID } from "node:crypto";
import { requireAccess } from "../billing/require-access";
import { getOwnerStore } from "../stores/service";
import { fetchPhoto, type FetchFailure } from "./fetch-photo";
import { ownPhotoKey } from "./own-photo";
import type { PhotoFacts } from "./read-photo";
import { createUploadUrl, missingS3Settings, readFile, readS3Config, storeFile, type S3Config, type UploadUrlSigner } from "./s3";
import type { UploadContentType, UploadGrant, UploadRequest, UploadSlotId } from "./types";
export type UploadResult =
  | ({ ok: true } & UploadGrant)
  | { ok: false; code: "store_not_found" | "uploads_unavailable" };

const extensionByContentType: Record<UploadContentType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function buildUploadKey(
  ownerPath: string,
  slotId: UploadSlotId,
  contentType: UploadContentType,
): string {
  return `${ownerPath}/${slotId}/${randomUUID()}.${extensionByContentType[contentType]}`;
}

export function buildPublicUrl(publicBaseUrl: string, key: string): string {
  return `${publicBaseUrl.replace(/\/+$/, "")}/${key}`;
}

function toOwnerPath(request: UploadRequest, userId: string, storeId: string): string {
  return request.slotId === "payments" ? `users/${userId}` : `stores/${storeId}`;
}

export async function createUploadGrant(
  request: UploadRequest,
  publicBaseUrl: string,
  signUrl: UploadUrlSigner = createUploadUrl,
  userId = "",
  storeId = "",
): Promise<UploadGrant> {
  const ownerPath = toOwnerPath(request, userId, storeId);
  const key = buildUploadKey(ownerPath, request.slotId, request.contentType);

  return {
    uploadUrl: await signUrl(key, request.contentType, request.size),
    publicUrl: buildPublicUrl(publicBaseUrl, key),
  };
}

// Product photos go to the owner's own store: the browser never names it.
async function findUploadStoreId(ownerId: string): Promise<string | null> {
  const store = await getOwnerStore(ownerId);

  if (!store) {
    return null;
  }

  await requireAccess(ownerId);
  return store.id;
}

function requireConfig(): S3Config | null {
  const config = readS3Config();

  if (!config) {
    console.error(`Photo uploads are off. Empty in the server settings: ${missingS3Settings().join(", ")}.`);
  }

  return config;
}

export async function requestUpload(ownerId: string, request: UploadRequest): Promise<UploadResult> {
  let storeId = "";

  if (request.slotId === "products") {
    const found = await findUploadStoreId(ownerId);

    if (!found) {
      return { ok: false, code: "store_not_found" };
    }

    storeId = found;
  }

  const config = requireConfig();

  if (!config) {
    return { ok: false, code: "uploads_unavailable" };
  }

  const grant = await createUploadGrant(request, config.publicBaseUrl, createUploadUrl, ownerId, storeId);
  return { ok: true, ...grant };
}

export type SavedPhoto = { publicUrl: string; size: number } & PhotoFacts;

export type SavePhotoResult =
  | { ok: true; value: SavedPhoto }
  | { ok: false; code: "store_not_found" | "uploads_unavailable" | FetchFailure };

// Copies a photo from the internet into the store's own storage, so it stays when the other site removes it.
export async function savePhotoFromLink(ownerId: string, link: string): Promise<SavePhotoResult> {
  const storeId = await findUploadStoreId(ownerId);

  if (!storeId) {
    return { ok: false, code: "store_not_found" };
  }

  const config = requireConfig();

  if (!config) {
    return { ok: false, code: "uploads_unavailable" };
  }

  const photo = await fetchPhoto(link);

  if (typeof photo === "string") {
    return { ok: false, code: photo };
  }

  const key = buildUploadKey(`stores/${storeId}`, "products", photo.facts.contentType);
  await storeFile(key, photo.facts.contentType, photo.file);

  return { ok: true, value: { publicUrl: buildPublicUrl(config.publicBaseUrl, key), size: photo.file.length, ...photo.facts } };
}

// Comes from the storage itself. Without a body the keys may not read there, and the public address is used.
export type OwnPhoto = { body: ReadableStream | null; contentType: string; publicUrl: string };

export async function openOwnPhoto(storeId: string, file: string): Promise<OwnPhoto | null> {
  const key = ownPhotoKey(storeId, file);
  const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL;

  if (!key || !publicBaseUrl) {
    return null;
  }

  return {
    body: await readFile(key).catch(() => null),
    contentType: file.endsWith(".jpg") ? "image/jpeg" : `image/${file.split(".")[1]}`,
    publicUrl: buildPublicUrl(publicBaseUrl, key),
  };
}
