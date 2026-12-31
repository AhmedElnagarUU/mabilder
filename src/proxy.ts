import { getSessionCookie } from "better-auth/cookies";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { isReservedSlug, slugFromHost, storeBasePath, storeUrl } from "./features/stores/store-url";
import { routing } from "./shared/i18n/routing";

const intlMiddleware = createMiddleware(routing);

const PROTECTED_PATH = new RegExp(
  `^/(${routing.locales.join("|")})(/(?:dashboard|edit|billing|shop)(?:/.*)?)$`,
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

// Store pages are not localized by path. With a stores domain, they move to their own address.
function storePathResponse(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;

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
    storeHostRewrite(request) ??
    storePathResponse(request) ??
    signInRedirect(request) ??
    intlMiddleware(request)
  );
}

export const config = {
  matcher: "/((?!api|preview|_next|_vercel|.*\\..*).*)",
};
