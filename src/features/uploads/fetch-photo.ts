// Reads a photo from an address on the internet that somebody gave us.
import { lookup } from "node:dns";
import { get as getHttp, type IncomingMessage } from "node:http";
import { get as getHttps } from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { isPublicAddress } from "./public-address";
import { readPhoto, type PhotoFacts } from "./read-photo";
import { MAX_UPLOAD_BYTES } from "./types";

const TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 3;

export type FetchFailure = "bad_link" | "not_reachable" | "not_a_photo" | "photo_too_large";
export type FetchedPhoto = { file: Buffer; facts: PhotoFacts };

type Allowed = (address: string) => boolean;

function readLink(link: string): URL | null {
  const url = URL.canParse(link) ? new URL(link) : null;
  return url && ["http:", "https:"].includes(url.protocol) && !url.username && !url.password ? url : null;
}

// The check is on the address that is really opened, so a name cannot change where it points in between.
function checkedLookup(isAllowed: Allowed): LookupFunction {
  return (hostname, options, callback) => {
    lookup(hostname, { ...options, all: true }, (error, addresses) => {
      const refused = error ?? (addresses.every(({ address }) => isAllowed(address)) ? null : new Error("Address not allowed."));

      if (refused || addresses.length === 0) {
        callback(refused ?? new Error("No address."), "", 0);
      } else if (options.all) {
        callback(null, addresses);
      } else {
        callback(null, addresses[0].address, addresses[0].family);
      }
    });
  };
}

function open(url: URL, isAllowed: Allowed, signal: AbortSignal): Promise<IncomingMessage> {
  const host = url.hostname.replace(/^\[|\]$/g, "");

  // A number address is opened without a lookup, so it is checked here.
  if (isIP(host) && !isAllowed(host)) {
    return Promise.reject(new Error("Address not allowed."));
  }

  const get = url.protocol === "https:" ? getHttps : getHttp;
  const headers = { accept: "image/webp,image/png,image/jpeg", "user-agent": "Mozilla/5.0 (compatible; photo import)" };

  return new Promise((resolve, reject) => {
    get(url, { headers, lookup: checkedLookup(isAllowed), signal, agent: false }, resolve).on("error", reject);
  });
}

async function readBody(response: IncomingMessage): Promise<Buffer | "photo_too_large"> {
  const parts: Buffer[] = [];
  let size = 0;

  for await (const part of response) {
    size += (part as Buffer).length;

    if (size > MAX_UPLOAD_BYTES) {
      response.destroy();
      return "photo_too_large";
    }

    parts.push(part as Buffer);
  }

  return Buffer.concat(parts);
}

async function follow(url: URL, isAllowed: Allowed, signal: AbortSignal, redirects: number): Promise<Buffer | FetchFailure> {
  const response = await open(url, isAllowed, signal);
  const status = response.statusCode ?? 0;
  const { location } = response.headers;

  if (status >= 300 && status < 400 && location) {
    response.destroy();
    const next = URL.canParse(location, url) ? readLink(new URL(location, url).href) : null;

    return next && redirects > 0 ? follow(next, isAllowed, signal, redirects - 1) : "not_reachable";
  }

  if (status !== 200) {
    response.destroy();
    return "not_reachable";
  }

  return readBody(response);
}

export async function fetchPhoto(link: string, isAllowed: Allowed = isPublicAddress): Promise<FetchedPhoto | FetchFailure> {
  const url = readLink(link);

  if (!url) {
    return "bad_link";
  }

  try {
    const file = await follow(url, isAllowed, AbortSignal.timeout(TIMEOUT_MS), MAX_REDIRECTS);

    if (typeof file === "string") {
      return file;
    }

    const facts = readPhoto(file);
    return facts ? { file, facts } : "not_a_photo";
  } catch {
    // Refused, not found, too slow: the difference is not told, so nobody can explore our network with it.
    return "not_reachable";
  }
}
