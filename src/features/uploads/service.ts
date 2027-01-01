import { randomUUID } from "node:crypto";
import { requireAccess } from "../billing/require-access";
import { getSite } from "../site-creation/service";
import { countUploadUses, insertUploadUse } from "./repository";
import { createUploadUrl, readS3Config, type UploadUrlSigner } from "./s3";
import {
  DAILY_UPLOAD_LIMITS,
  type UploadContentType,
  type UploadGrant,
  type UploadRequest,
  type UploadSlotId,
} from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

export type UploadResult =
  | ({ ok: true } & UploadGrant)
  | { ok: false; code: "site_not_found" | "uploads_unavailable" | "upload_limit" };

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
  userId = "",
): Promise<UploadGrant> {
  const ownerPath = request.slotId === "payments" ? `users/${userId}` : `sites/${request.siteId}`;
  const key = buildUploadKey(ownerPath, request.slotId, request.contentType);

  return {
    uploadUrl: await signUrl(key, request.contentType, request.size),
    publicUrl: buildPublicUrl(publicBaseUrl, key),
  };
}

async function checkSiteAccess(ownerId: string, siteId: string | undefined): Promise<boolean> {
  if (!siteId || !(await getSite(ownerId, siteId))) {
    return false;
  }

  await requireAccess(ownerId);
  return true;
}

// The use is stored before it is counted, so parallel requests cannot pass the limit together.
async function isWithinDailyLimit(ownerId: string, slotId: UploadSlotId): Promise<boolean> {
  await insertUploadUse(ownerId, slotId);
  const used = await countUploadUses(ownerId, slotId, new Date(Date.now() - DAY_MS));

  return used <= DAILY_UPLOAD_LIMITS[slotId];
}

export async function requestUpload(ownerId: string, request: UploadRequest): Promise<UploadResult> {
  if (request.slotId !== "payments" && !(await checkSiteAccess(ownerId, request.siteId))) {
    return { ok: false, code: "site_not_found" };
  }

  const config = readS3Config();

  if (!config) {
    return { ok: false, code: "uploads_unavailable" };
  }

  if (!(await isWithinDailyLimit(ownerId, request.slotId))) {
    return { ok: false, code: "upload_limit" };
  }

  const grant = await createUploadGrant(request, config.publicBaseUrl, createUploadUrl, ownerId);
  return { ok: true, ...grant };
}
