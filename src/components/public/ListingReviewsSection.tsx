import { MessageSquareQuote } from "lucide-react";
import { StarRating } from "@/components/public/StarRating";
import { ReviewsPerRatingChart } from "@/components/public/ReviewsPerRatingChart";
import type { DisplayReview, RatingBreakdown } from "@/lib/attorney-helpers";

interface ListingReviewsSectionProps {
  reviews: DisplayReview[];
  breakdown: RatingBreakdown[];
  averageRating: number;
  totalReviews: number;
}

/** Reviews summary with bar chart and featured review cards (single column) */
export function ListingReviewsSection({
  reviews,
  breakdown,
  averageRating,
  totalReviews,
}: ListingReviewsSectionProps) {
  const hasBreakdown = breakdown.some((r) => r.count > 0);
  const hasReviews = reviews.length > 0;
  const hasRatingSummary = averageRating > 0 || totalReviews > 0;

  if (!hasBreakdown && !hasReviews && !hasRatingSummary) return null;

  return (
    <section className="rounded-xl border bg-white p-6 shadow-sm">
      <h2 className="font-heading text-2xl font-bold text-navy">
        <MessageSquareQuote className="mr-2 inline size-6 text-gold" />
        Client Reviews
      </h2>

      <div className="mt-6 space-y-8">
        {(hasBreakdown || hasRatingSummary) && (
          <div>
            <div className="mb-4 flex items-baseline gap-3">
              <span className="font-heading text-4xl font-bold text-navy">
                {averageRating > 0 ? averageRating.toFixed(1) : "—"}
              </span>
              <div>
                <StarRating
                  rating={averageRating}
                  reviews={totalReviews}
                  size="sm"
                />
              </div>
            </div>
            {hasBreakdown && (
              <ReviewsPerRatingChart
                breakdown={breakdown}
                totalReviews={totalReviews}
              />
            )}
          </div>
        )}

        {hasReviews && (
          <div>
            <h3 className="mb-4 font-heading text-lg font-semibold text-navy">
              Featured Reviews
            </h3>
            <div className="space-y-4">
              {reviews.map((review, index) => (
                <blockquote
                  key={index}
                  className="rounded-lg border bg-surface/30 p-4"
                >
                  <StarRating rating={review.rating} showCount={false} size="sm" />
                  {review.text && (
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      &ldquo;{review.text}&rdquo;
                    </p>
                  )}
                  <footer className="mt-3 text-sm font-medium text-navy">
                    — {review.author}
                    {review.date && (
                      <span className="font-normal text-muted-foreground">
                        {" "}
                        · {review.date}
                      </span>
                    )}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
