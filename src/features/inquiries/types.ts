// What is left of the removed website builder: the admin area still counts the stored requests.
export const spamReasons = ["links", "name_link", "gibberish", "duplicate", "owner"] as const;

export type SpamReason = (typeof spamReasons)[number];

export type InquiryCounts = {
  total: number;
  valid: number;
  spam: number;
  newCount: number;
};

export type InquiryStats = {
  total: number;
  today: number;
  last7Days: number;
  last30Days: number;
  valid: number;
  spam: number;
  spamReasons: Partial<Record<SpamReason, number>>;
  topSites: { siteId: string; ownerId: string; count: number }[];
};
