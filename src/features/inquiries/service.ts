import { countOwnerInquiries, findInquiryStats } from "./repository";
import type { InquiryCounts, InquiryStats } from "./types";

export function getInquiryStats(now: Date = new Date()): Promise<InquiryStats> {
  return findInquiryStats(now);
}

export function getInquiryCountsForOwner(ownerId: string): Promise<InquiryCounts> {
  return countOwnerInquiries(ownerId);
}
