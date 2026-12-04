import type { RatingSummary } from "@/lib/data";

export const MIN_RELIABILITY_REVIEWS = 3;

export function reliabilityScore(summary?: RatingSummary | null) {
  return summary && summary.count >= MIN_RELIABILITY_REVIEWS ? summary.categories.reliability : null;
}
