import { connectToDatabase } from "../../shared/db/mongoose";
import { SiteModel } from "./model";
import type { SiteStatus, SiteSummary } from "./types";

type LeanSite = {
  _id: { toString(): string };
  slug: string;
  brief?: { businessName?: string; industry?: string };
  status: SiteStatus;
  updatedAt: Date;
};

function toSummary(site: LeanSite): SiteSummary {
  return {
    id: site._id.toString(),
    slug: site.slug,
    businessName: site.brief?.businessName ?? "",
    industry: site.brief?.industry ?? "",
    status: site.status,
    updatedAt: site.updatedAt.toISOString(),
  };
}

export async function listSites(ownerId: string): Promise<SiteSummary[]> {
  await connectToDatabase();

  const sites = (await SiteModel.find({ ownerId })
    .sort({ updatedAt: -1 })
    .lean()) as unknown as LeanSite[];

  return sites.map(toSummary);
}
