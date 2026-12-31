import type { QueryFilter } from "mongoose";
import { connectToDatabase } from "../../shared/db/mongoose";
import { InquiryModel, type InquiryDocument } from "./model";
import type { InquiryCounts, InquiryStats, SpamReason } from "./types";

async function countInquiries(filter: QueryFilter<InquiryDocument>): Promise<number> {
  await connectToDatabase();
  return InquiryModel.countDocuments(filter);
}

export async function countOwnerInquiries(ownerId: string): Promise<InquiryCounts> {
  const [total, spam, newCount] = await Promise.all([
    countInquiries({ ownerId }),
    countInquiries({ ownerId, spam: true }),
    countInquiries({
      ownerId,
      spam: false,
      $or: [
        { kind: { $ne: "review" }, status: "new" },
        { kind: "review", reviewStatus: "pending" },
      ],
    }),
  ]);

  return { total, valid: total - spam, spam, newCount };
}

export async function findInquiryStats(now: Date): Promise<InquiryStats> {
  await connectToDatabase();

  const since = (days: number) => ({ createdAt: { $gte: new Date(now.getTime() - days * 86_400_000) } });
  const [total, today, last7Days, last30Days, spam, reasons, sites] = await Promise.all([
    InquiryModel.countDocuments({}),
    InquiryModel.countDocuments(since(1)),
    InquiryModel.countDocuments(since(7)),
    InquiryModel.countDocuments(since(30)),
    InquiryModel.countDocuments({ spam: true }),
    InquiryModel.aggregate<{ _id: SpamReason; count: number }>([
      { $match: { spam: true, spamReason: { $exists: true } } },
      { $group: { _id: "$spamReason", count: { $sum: 1 } } },
    ]),
    InquiryModel.aggregate<{ _id: { siteId: string; ownerId: string }; count: number }>([
      { $match: { spam: false } },
      { $group: { _id: { siteId: "$siteId", ownerId: "$ownerId" }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
  ]);

  return {
    total,
    today,
    last7Days,
    last30Days,
    valid: total - spam,
    spam,
    spamReasons: Object.fromEntries(reasons.map((row) => [row._id, row.count])),
    topSites: sites.map((row) => ({ ...row._id, count: row.count })),
  };
}
