import { headers } from "next/headers";
import { cache } from "react";
import { getSession } from "@/features/auth/session";
import { getPreview, type StorePreview } from "./service";
import { readThemeToken, type ThemeChoice } from "./theme-choice";
import { previewTheme } from "./themes";

export type OpenedPreview = StorePreview & { kind: "design" | "theme" | "picture" };

// What fits in a small picture.
const PICTURE_PRODUCTS = 4;

async function openTheme(choice: ThemeChoice, picture: boolean): Promise<OpenedPreview | null> {
  const session = await getSession(await headers());
  const preview = session && (await previewTheme(session.user.id, choice));

  if (!preview) {
    return null;
  }

  return picture
    ? { ...preview, products: preview.products.slice(0, PICTURE_PRODUCTS), kind: "picture" }
    : { ...preview, kind: "theme" };
}

// A design opens with its secret token; a theme opens only for the signed-in seller, with their own store.
// The layout and the page both ask for it; cache reads it once per request.
export const openPreview = cache(async (token: string): Promise<OpenedPreview | null> => {
  const theme = readThemeToken(token);

  if (theme) {
    return openTheme(theme.choice, theme.picture);
  }

  const preview = await getPreview(token);
  return preview && { ...preview, kind: "design" };
});
