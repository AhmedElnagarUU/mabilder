// What is left of the removed website builder: the admin area still reads the stored sites.
export type SiteStatus = "draft" | "generating" | "ready" | "error";

export type SiteSummary = {
  id: string;
  slug: string;
  businessName: string;
  industry: string;
  status: SiteStatus;
  updatedAt: string;
};
