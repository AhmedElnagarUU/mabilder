import { getSessionCookie } from "better-auth/cookies";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { isOfferHost, isReservedPageSlug, pageUrl } from "./features/landing-pages/page-url";
import { isReservedSlug, isWwwHost, slugFromHost, storeBasePath, storeUrl } from "./features/stores/store-url";
import { routing } from "./shared/i18n/routing";

const intlMiddleware = createMiddleware(routing);

const PAGE_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// No landing page can have this address, so it always shows "not available".
const NO_OFFER = "/offer/-";

const SEARCH_FILES = ["/sitemap.xml", "/robots.txt"];

const PROTECTED_PATH = new RegExp(
  `^/(${routing.locales.join("|")})(/(?:billing|connect|shop)(?:/.*)?)$`,
);

function signInRedirect(request: NextRequest): NextResponse | null {
  const match = PROTECTED_PATH.exec(request.nextUrl.pathname);

  if (!match || getSessionCookie(request)) {
    return null;
  }

  const [, locale, path] = match;
  const url = new URL(`/${locale}/sign-in`, request.url);
  url.searchParams.set("next", `${path}${request.nextUrl.search}`);

  return NextResponse.redirect(url);
}

function wwwRedirect(request: NextRequest): NextResponse | null {
  if (!isWwwHost(request.headers.get("host")) || !process.env.NEXT_PUBLIC_APP_URL) {
    return null;
  }

  const { pathname, search } = request.nextUrl;
  return NextResponse.redirect(new URL(`${pathname}${search}`, process.env.NEXT_PUBLIC_APP_URL), 308);
}

// On a store address every path belongs to that store, so the rest of the app answers 404 there.
function storeHostRewrite(request: NextRequest): NextResponse | null {
  const slug = slugFromHost(request.headers.get("host"));

  if (!slug) {
    return null;
  }

  const { pathname, search } = request.nextUrl;
  const path = pathname === "/" ? "" : pathname;

  return NextResponse.rewrite(new URL(`/store/${slug}${path}${search}`, request.url));
}

// The landing pages' own address serves landing pages and nothing else of the app.
function offerHostRewrite(request: NextRequest): NextResponse | null {
  if (!isOfferHost(request.headers.get("host"))) {
    return null;
  }

  const { pathname, search } = request.nextUrl;
  const slug = pathname.slice(1);
  const path = PAGE_SLUG.test(slug) && !isReservedPageSlug(slug) ? `/offer/${slug}` : NO_OFFER;

  return NextResponse.rewrite(new URL(`${path}${search}`, request.url));
}

// Landing pages have no locale in their path. With a stores domain, they move to their own address; drafts stay here.
function offerPathResponse(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;

  if (!pathname.startsWith("/offer/")) {
    return null;
  }

  const slug = pathname.slice("/offer/".length);
  const address = pageUrl(slug);

  // Without a stores domain the address is this very path.
  if (PAGE_SLUG.test(slug) && !isReservedPageSlug(slug) && !address.endsWith(pathname)) {
    return NextResponse.redirect(`${address}${search}`);
  }

  return NextResponse.next();
}

// The app's own sitemap and robots files are served as they are, never under a locale.
function searchFileResponse(request: NextRequest): NextResponse | null {
  return SEARCH_FILES.includes(request.nextUrl.pathname) ? NextResponse.next() : null;
}

// Store pages are not localized by path. With a stores domain, they move to their own address.
function storePathResponse(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;

  // A design preview has no locale in its path either.
  if (pathname.startsWith("/preview/")) {
    return NextResponse.next();
  }

  if (pathname !== "/store" && !pathname.startsWith("/store/")) {
    return null;
  }

  const [, , slug = "", ...rest] = pathname.split("/");

  if (/^[a-z0-9-]+$/.test(slug) && !isReservedSlug(slug) && storeBasePath(slug) === "") {
    const path = rest.length > 0 ? `/${rest.join("/")}` : "";
    return NextResponse.redirect(`${storeUrl(slug)}${path}${search}`);
  }

  return NextResponse.next();
}

// The sign-in redirect is optimistic only; pages and APIs check the session on the server.
export default function proxy(request: NextRequest) {
  return (
    wwwRedirect(request) ??
    offerHostRewrite(request) ??
    storeHostRewrite(request) ??
    searchFileResponse(request) ??
    storePathResponse(request) ??
    offerPathResponse(request) ??
    signInRedirect(request) ??
    intlMiddleware(request)
  );
}

export const config = {
  // Paths with a dot are skipped, except the two files that differ between store addresses.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)", "/sitemap.xml", "/robots.txt"],
};
