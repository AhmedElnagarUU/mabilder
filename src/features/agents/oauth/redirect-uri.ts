const APP_SCHEMES = ["cursor:", "vscode:", "vscode-insiders:", "windsurf:"];
const LOOPBACK_HOSTS = ["localhost", "127.0.0.1", "[::1]"];
const MAX_LENGTH = 2000;

function parseUrl(value: string): URL | null {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

function isLoopback(url: URL): boolean {
  return url.protocol === "http:" && LOOPBACK_HOSTS.includes(url.hostname);
}

export function isAllowedRedirectUri(value: string): boolean {
  // The URL parser silently drops tabs and line breaks, and an empty "#" leaves no hash.
  if (value.length > MAX_LENGTH || /[\s\p{Cc}#]/u.test(value)) {
    return false;
  }

  const url = parseUrl(value);

  if (!url || url.username || url.password) {
    return false;
  }

  return url.protocol === "https:" || isLoopback(url) || APP_SCHEMES.includes(url.protocol);
}

function withoutPort(url: URL): string {
  const copy = new URL(url);
  copy.port = "";
  return copy.href;
}

// Desktop apps listen on a random port, so loopback addresses may differ in the port only.
function isSameLoopback(requested: URL, registered: string): boolean {
  const known = parseUrl(registered);
  return !!known && isLoopback(known) && isLoopback(requested) && withoutPort(known) === withoutPort(requested);
}

export function matchesRegisteredUri(requested: string, registered: string[]): boolean {
  if (!isAllowedRedirectUri(requested)) {
    return false;
  }

  const url = new URL(requested);
  return registered.some((known) => known === requested || isSameLoopback(url, known));
}

export function returnHost(redirectUri: string): string {
  const url = new URL(redirectUri);
  return url.protocol === "https:" || url.protocol === "http:" ? url.host : url.protocol.slice(0, -1);
}

export function addToRedirectUri(redirectUri: string, params: Record<string, string | undefined>): string {
  const url = new URL(redirectUri);

  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined) {
      url.searchParams.set(name, value);
    }
  }

  return url.toString();
}
