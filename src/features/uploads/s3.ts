import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export const UPLOAD_URL_EXPIRES_SECONDS = 5 * 60;
const READ_TIMEOUT_MS = 8_000;

export type S3Config = {
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
  endpoint?: string;
};

export type UploadUrlSigner = (key: string, contentType: string, size: number) => Promise<string>;

const requiredSettings = [
  "S3_REGION",
  "S3_BUCKET",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
  "S3_PUBLIC_BASE_URL",
] as const;

// The names of the settings that are empty. Their values are never shown or logged.
export function missingS3Settings(): string[] {
  return requiredSettings.filter((name) => !process.env[name]);
}

export function readS3Config(): S3Config | null {
  const [region, bucket, accessKeyId, secretAccessKey, publicBaseUrl] = requiredSettings.map((name) => process.env[name]);

  if (!region || !bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
    return null;
  }

  return {
    region,
    bucket,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl,
    endpoint: process.env.S3_ENDPOINT || undefined,
  };
}

// An endpoint means S3-compatible storage such as Cloudflare R2; without one, uploads go to Amazon S3.
// The checksum is only calculated when required, so it never lands in the signed URL.
function createClient(config: S3Config): S3Client {
  return new S3Client({
    region: config.region,
    endpoint: config.endpoint,
    forcePathStyle: Boolean(config.endpoint),
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
}

// For a photo our own server has read.
export async function storeFile(key: string, contentType: string, file: Buffer): Promise<void> {
  const config = readS3Config();

  if (!config) {
    throw new Error("S3 is not configured.");
  }

  await createClient(config).send(
    new PutObjectCommand({ Bucket: config.bucket, Key: key, ContentType: contentType, Body: file }),
  );
}

export async function readFile(key: string): Promise<ReadableStream | null> {
  const config = readS3Config();

  if (!config) {
    return null;
  }

  const { Body } = await createClient(config).send(
    new GetObjectCommand({ Bucket: config.bucket, Key: key }),
    { abortSignal: AbortSignal.timeout(READ_TIMEOUT_MS) },
  );

  return Body?.transformToWebStream() ?? null;
}

// Signing the content type and length means the browser cannot send a different type or size.
export const createUploadUrl: UploadUrlSigner = async (key, contentType, size) => {
  const config = readS3Config();

  if (!config) {
    throw new Error("S3 is not configured.");
  }

  const command = new PutObjectCommand({
    Bucket: config.bucket,
    Key: key,
    ContentType: contentType,
    ContentLength: size,
  });

  return getSignedUrl(createClient(config), command, {
    expiresIn: UPLOAD_URL_EXPIRES_SECONDS,
    signableHeaders: new Set(["content-type", "content-length"]),
  });
};
