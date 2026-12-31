// Proof that the guide was read: save_design_draft asks for it. Nothing is stored.
import { createHmac } from "node:crypto";
import { GUIDE_VERSION } from "./guide";

export function guideCode(storeId: string): string {
  return createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "")
    .update(`design-guide:${GUIDE_VERSION}:${storeId}`)
    .digest("hex")
    .slice(0, 12);
}
