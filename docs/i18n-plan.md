# i18n Plan: Arabic + English

Product view: `docs/PRD.md` §10. Rules: `CODE_RULES.md` §6.

The app UI is translated with `next-intl`. Store pages have no locale in the path: each store has one language,
and its pages use the `storefront` texts of that language.

## 1. App UI (next-intl)

### Library
`next-intl` (approved in `CODE_RULES.md` §4). Version 4.x supports Next 16.

### Locales
- `en` (default) and `ar`.
- Prefix always: `/en/shop`, `/ar/shop`.
- `/` redirects to the best match from `Accept-Language`, falling back to `/en`.

### Files

```text
src/shared/i18n/
  routing.ts          defineRouting({ locales: ["en", "ar"], defaultLocale: "en", localePrefix: "always" })
  request.ts          getRequestConfig: validates the locale, loads src/messages/<locale>.json
  navigation.ts       createNavigation(routing) → Link, redirect, usePathname, useRouter
  direction.ts        getDirection(locale) → "rtl" | "ltr"
  locale-switcher.tsx client component: switches en ⇄ ar on the same path
src/messages/
  en.json
  ar.json             same keys as en.json, always
src/proxy.ts          next-intl middleware (Next 16 calls middleware "proxy"; file is proxy.ts)
next.config.ts        wrapped with createNextIntlPlugin("./src/shared/i18n/request.ts")
```

`i18n` lives in `src/shared/` because every feature with UI uses it, and it holds no domain logic.

### Routes after the move

```text
src/app/
  [locale]/
    layout.tsx               <html lang={locale} dir={dir}>, fonts, NextIntlClientProvider
    page.tsx                 landing
    shop/page.tsx
    shop/new/page.tsx
    not-found.tsx
  api/**                     NOT localized
  store/[slug]/**            NOT localized (each store has one language)
  globals.css  icon.svg      stay at app root
```

- Every `[locale]` layout and page calls `setRequestLocale(locale)` so pages can stay static.
  `generateStaticParams` returns both locales.
- The proxy matcher skips `api`, `_next`, and files with an extension.
- Server components use `getTranslations`. Client components use `useTranslations`.
- Internal links use `Link` from `src/shared/i18n/navigation.ts`, never `next/link`, so the locale is kept.

### Message keys
Namespaced by feature. The key names say where the text is used, not what it says:

```json
{
  "common":       { "save": "Save", "cancel": "Cancel", "language": "العربية" },
  "landing":      { "hero": { "title": "...", "cta": "..." } },
  "shop":         { "home": { ... }, "orders": { ... }, "errors": { ... } },
  "storefront":   { ... }
}
```

- `en.json` and `ar.json` always have the same keys. `npm run check:messages` fails when they differ.
- Page `metadata` uses `generateMetadata` + `getTranslations`.
- API routes return a stable `code` with every error, e.g. `{ "error": "…", "code": "store_not_found" }`.
  The UI shows a translated message for that code. The English `error` text is only for logs and debugging.

### RTL and fonts
- `dir="rtl"` on `<html>` for Arabic.
- Logical classes only: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`.
  Arrows and chevrons get `rtl:rotate-180`.
- Arabic font: `IBM_Plex_Sans_Arabic` from `next/font/google`, used when the locale is `ar`. Latin fonts stay as they are.
