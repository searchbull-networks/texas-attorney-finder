import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  reviews?: number;
  size?: "sm" | "md" | "lg";
  showCount?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
};

/** Visual star rating (read-only) with optional review count */
export function StarRating({
  rating,
  reviews,
  size = "md",
  showCount = true,
  className,
}: StarRatingProps) {
  const stars = Array.from({ length: 5 }, (_, i) => {
    const filled = rating >= i + 1;
    const half = !filled && rating >= i + 0.5;

    return (
      <Star
        key={i}
        className={cn(
          sizeClasses[size],
          filled || half ? "fill-gold text-gold" : "fill-muted text-muted-foreground/30",
        )}
      />
    );
  });

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
        {stars}
      </div>
      <span className="text-sm font-medium text-navy">{rating.toFixed(1)}</span>
      {showCount && reviews !== undefined && (
        <span className="text-sm text-muted-foreground">({reviews} reviews)</span>
      )}
    </div>
  );
}
