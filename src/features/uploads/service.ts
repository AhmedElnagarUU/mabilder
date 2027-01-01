import { createHash, randomUUID } from "node:crypto";
import { requireAccess } from "../billing/require-access";
import { getOwnerStore } from "../stores/service";
import { fetchPhoto, type FetchFailure } from "./fetch-photo";
import { ownPhotoKey } from "./own-photo";
import { proofKey, proofPath } from "./own-proof";
import type { PhotoFacts } from "./read-photo";
import { takeUpload } from "./repository";
import {
  canKeepProofs,
  createProofReadUrl,
  createProofUploadUrl,
  createUploadUrl,
  missingS3Settings,
  readFile,
  readS3Config,
  storeFile,
  type S3Config,
  type UploadUrlSigner,
} from "./s3";
import { DAILY_UPLOAD_LIMITS, type UploadContentType, type UploadGrant, type UploadRequest, type UploadSlotId } from "./types";

export type UploadResult =
  | ({ ok: true } & UploadGrant)
  | { ok: false; code: "uploads_unavailable" | "upload_limit" };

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

export async function createUploadGrant(
  request: UploadRequest,
  publicBaseUrl: string,
  signUrl: UploadUrlSigner = createUploadUrl,
  folder = "",
): Promise<UploadGrant> {
  const key = buildUploadKey(folder, request.slotId, request.contentType);

  return {
    uploadUrl: await signUrl(key, request.contentType, request.size),
    publicUrl: buildPublicUrl(publicBaseUrl, key),
  };
}

// Photos go to the owner's own store: the browser never names it. Without a store (landing pages) they go to a
// folder of the owner. Photo addresses are public and the owner's id is not, so the folder has a hash as its name.
async function findPhotoFolder(ownerId: string): Promise<string> {
  await requireAccess(ownerId);
  const store = await getOwnerStore(ownerId);

  if (store) {
    return `stores/${store.id}`;
  }

  const secret = process.env.BETTER_AUTH_SECRET ?? "";
  return `owners/${createHash("sha256").update(`photos${ownerId}${secret}`).digest("hex").slice(0, 24)}`;
}

function requireConfig(): S3Config | null {
  const config = readS3Config();

  if (!config) {
    console.error(`Photo uploads are off. Empty in the server settings: ${missingS3Settings().join(", ")}.`);
  }

  return config;
}

// A payment screenshot shows a name and a phone number, so it goes to the private bucket.
async function requestProofUpload(userId: string, request: UploadRequest): Promise<UploadResult> {
  if (!canKeepProofs()) {
    console.error("Payment screenshots are off. S3_PRIVATE_BUCKET is empty or the same as S3_BUCKET, or another S3_ setting is empty.");
    return { ok: false, code: "uploads_unavailable" };
  }

  if (!(await takeUpload(userId, "payments", DAILY_UPLOAD_LIMITS.payments))) {
    return { ok: false, code: "upload_limit" };
  }

  const key = buildUploadKey(`users/${userId}`, "payments", request.contentType);
  const uploadUrl = await createProofUploadUrl(key, request.contentType, request.size);

  return { ok: true, uploadUrl, publicUrl: proofPath(key) };
}

// A link that opens the screenshot for a minute, or null. The caller checks who may see it.
export async function openProof(userId: string, file: string): Promise<string | null> {
  const key = proofKey(userId, file);
  return key ? createProofReadUrl(key) : null;
}

export async function requestUpload(ownerId: string, request: UploadRequest): Promise<UploadResult> {
  if (request.slotId === "payments") {
    return requestProofUpload(ownerId, request);
  }

  const folder = await findPhotoFolder(ownerId);
  const config = requireConfig();

  if (!config) {
    return { ok: false, code: "uploads_unavailable" };
  }

  if (!(await takeUpload(ownerId, "products", DAILY_UPLOAD_LIMITS.products))) {
    return { ok: false, code: "upload_limit" };
  }

  const grant = await createUploadGrant(request, config.publicBaseUrl, createUploadUrl, folder);
  return { ok: true, ...grant };
}

export type SavedPhoto = { publicUrl: string; size: number } & PhotoFacts;

export type SavePhotoResult =
  | { ok: true; value: SavedPhoto }
  | { ok: false; code: "uploads_unavailable" | "upload_limit" | FetchFailure };

// Copies a photo from the internet into the store's own storage, so it stays when the other site removes it.
export async function savePhotoFromLink(ownerId: string, link: string): Promise<SavePhotoResult> {
  const folder = await findPhotoFolder(ownerId);
  const config = requireConfig();

  if (!config) {
    return { ok: false, code: "uploads_unavailable" };
  }

  if (!(await takeUpload(ownerId, "products", DAILY_UPLOAD_LIMITS.products))) {
    return { ok: false, code: "upload_limit" };
  }

  const photo = await fetchPhoto(link);

  if (typeof photo === "string") {
    return { ok: false, code: photo };
  }

  const key = buildUploadKey(folder, "products", photo.facts.contentType);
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
