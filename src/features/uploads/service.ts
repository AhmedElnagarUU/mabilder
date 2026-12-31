import { randomUUID } from "node:crypto";
import { requireAccess } from "../billing/require-access";
import { getOwnerStore } from "../stores/service";
import { createUploadUrl, missingS3Settings, readS3Config, type UploadUrlSigner } from "./s3";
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

export async function requestUpload(ownerId: string, request: UploadRequest): Promise<UploadResult> {
  let storeId = "";

  if (request.slotId === "products") {
    const found = await findUploadStoreId(ownerId);

    if (!found) {
      return { ok: false, code: "store_not_found" };
    }

    storeId = found;
  }

  const config = readS3Config();

  if (!config) {
    console.error(`Photo uploads are off. Empty in the server settings: ${missingS3Settings().join(", ")}.`);
    return { ok: false, code: "uploads_unavailable" };
  }

  const grant = await createUploadGrant(request, config.publicBaseUrl, createUploadUrl, ownerId, storeId);
  return { ok: true, ...grant };
}
