import type { StoreDesign } from "@/features/stores/design";

export type SetDesign = (changes: Partial<StoreDesign>, part?: number) => void;
