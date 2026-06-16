import { Clock, TrendingUp } from "lucide-react";
import type { Attorney } from "@/types";
import { parsePopularTimesLines } from "@/lib/attorney-helpers";

interface ListingHoursSectionProps {
  attorney: Attorney;
}

/** Popular times block for main listing content */
export function ListingHoursSection({ attorney }: ListingHoursSectionProps) {
  const popularLines = parsePopularTimesLines(attorney.popular_times);
  const mostPopularLines = parsePopularTimesLines(attorney.most_popular_times);

  return (
    <section className="rounded-xl border bg-white p-6 shadow-sm">
      <h2 className="font-heading text-2xl font-bold text-navy">
        <Clock className="mr-2 inline size-6 text-gold" />
        Hours & Availability
      </h2>

      <div className="mt-6 space-y-6">
        {popularLines.length > 0 && (
          <div>
            <h3 className="mb-3 flex items-center gap-2 font-heading text-lg font-semibold text-navy">
              <TrendingUp className="size-5 text-gold" />
              Popular Times
            </h3>
            <ul className="space-y-2 rounded-lg border bg-surface/50 p-4 text-sm text-muted-foreground">
              {popularLines.map((line, i) => (
                <li key={i} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}

        {mostPopularLines.length > 0 && (
          <div>
            <h3 className="mb-3 flex items-center gap-2 font-heading text-lg font-semibold text-navy">
              <TrendingUp className="size-5 text-gold" />
              Most Popular Times
            </h3>
            <ul className="space-y-2 rounded-lg border bg-surface/50 p-4 text-sm text-muted-foreground">
              {mostPopularLines.map((line, i) => (
                <li key={i} className="leading-relaxed">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
