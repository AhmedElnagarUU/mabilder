import type { LandingPage } from "../types";
import type { PageDraft } from "./page-draft";

// What every group of the editor gets.
export type GroupProps = {
  page: LandingPage;
  draft: PageDraft;
  busy: boolean;
  change: (update: (draft: PageDraft) => PageDraft) => void;
  errorOf: (field: string) => string | undefined;
};
