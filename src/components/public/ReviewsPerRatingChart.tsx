import { Star } from "lucide-react";
import type { RatingBreakdown } from "@/lib/attorney-helpers";

interface ReviewsPerRatingChartProps {
  breakdown: RatingBreakdown[];
  totalReviews?: number;
}

/** Horizontal bar chart for Google-style reviews per star rating */
export function ReviewsPerRatingChart({
  breakdown,
  totalReviews,
}: ReviewsPerRatingChartProps) {
  const maxCount = Math.max(...breakdown.map((r) => r.count), 1);
  const total =
    totalReviews ?? breakdown.reduce((sum, row) => sum + row.count, 0);

  if (total === 0) {
    return (
      <p className="text-sm text-muted-foreground">No rating breakdown available.</p>
    );
  }

  return (
    <div className="space-y-3">
      {breakdown.map(({ star, count }) => {
        const widthPct = maxCount > 0 ? (count / maxCount) * 100 : 0;
        const pctOfTotal = total > 0 ? Math.round((count / total) * 100) : 0;

        return (
          <div key={star} className="flex items-center gap-3 text-sm">
            <div className="flex w-12 shrink-0 items-center gap-1 font-medium text-navy">
              <span>{star}</span>
              <Star className="size-3.5 fill-gold text-gold" />
            </div>
            <div className="relative h-3 flex-1 overflow-hidden rounded-full bg-surface">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-gold to-gold-light transition-all"
                style={{ width: `${widthPct}%`, minWidth: count > 0 ? "4px" : "0" }}
              />
            </div>
            <span className="w-8 shrink-0 text-right tabular-nums text-muted-foreground">
              {count}
            </span>
            <span className="hidden w-10 shrink-0 text-right text-xs text-muted-foreground sm:inline">
              {pctOfTotal}%
            </span>
          </div>
        );
      })}
      <p className="pt-1 text-xs text-muted-foreground">
        Based on {total.toLocaleString()} review{total !== 1 ? "s" : ""}
      </p>
    </div>
  );
}
