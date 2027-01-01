// The layout, the head and the page all need the same page: it is read once per request.
import { cache } from "react";
import { getPreviewPage, getPublicPage } from "../service";

export const loadOffer = cache(getPublicPage);
export const loadOfferPreview = cache(getPreviewPage);
