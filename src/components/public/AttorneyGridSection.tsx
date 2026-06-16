import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AttorneyCard } from "@/components/public/AttorneyCard";
import type { Attorney } from "@/types";

interface AttorneyGridSectionProps {
  title: string;
  subtitle?: string;
  attorneys: Attorney[];
  viewAllHref?: string;
  viewAllLabel?: string;
  /** Inline layout for main content column (3×2 grid, no full-width border) */
  compact?: boolean;
  emptyMessage?: string;
}

/** Grid of attorney cards with optional "view all" link */
export function AttorneyGridSection({
  title,
  subtitle,
  attorneys,
  viewAllHref,
  viewAllLabel = "View all",
  compact = false,
  emptyMessage,
}: AttorneyGridSectionProps) {
  const items = attorneys.slice(0, 6);

  return (
    <section className={compact ? undefined : "border-t pt-12"}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy">{title}</h2>
          {subtitle && (
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          )}
        </div>
        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-gold"
          >
            {viewAllLabel}
            <ArrowRight className="size-4" />
          </Link>
        )}
      </div>

      {items.length > 0 ? (
        <div
          className={
            compact
              ? "mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3"
              : "mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          }
        >
          {items.map((item) => (
            <AttorneyCard key={item.id} attorney={item} />
          ))}
        </div>
      ) : (
        emptyMessage && (
          <p className="mt-4 text-sm text-muted-foreground">{emptyMessage}</p>
        )
      )}
    </section>
  );
}
