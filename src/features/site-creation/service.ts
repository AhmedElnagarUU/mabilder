import { listSites as listSiteRecords } from "./repository";
import type { SiteSummary } from "./types";

export function listSites(ownerId: string): Promise<SiteSummary[]> {
  return listSiteRecords(ownerId);
}
