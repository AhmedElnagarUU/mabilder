import type { StoreStyle } from "../../stores/types";
import { atelier } from "./atelier";
import type { StyleKit } from "./kit";
import { noir } from "./noir";
import { pop } from "./pop";

export const storeStyleKits: Record<StoreStyle, StyleKit> = { atelier, pop, noir };
