import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { generateCategorySlug } from "@/lib/slug";
import type { CategoryOfferingServices } from "@/types";
import { Badge } from "@/components/ui/badge";

interface ListingServicesSectionProps {
  mainCategory: string | null | undefined;
  categories: string[] | null | undefined;
  offering: CategoryOfferingServices | null;
}

/** Services & practice areas with optional AI-generated offering content */
export function ListingServicesSection({
  mainCategory,
  categories,
  offering,
}: ListingServicesSectionProps) {
  const hasBadges = Boolean(mainCategory || categories?.length);
  if (!hasBadges && !offering) return null;

  const mainCategorySlug = mainCategory
    ? generateCategorySlug(mainCategory)
    : null;

  return (
    <section>
      <h2 className="font-heading text-2xl font-bold text-navy">
        Services & Practice Areas
      </h2>

      {hasBadges && (
        <div className="mt-4 flex flex-wrap gap-2">
          {mainCategory && (
            <Badge variant="secondary" className="bg-surface text-navy">
              {mainCategorySlug ? (
                <Link
                  href={`/category/${mainCategorySlug}`}
                  className="hover:text-gold"
                >
                  {mainCategory}
                </Link>
              ) : (
                mainCategory
              )}
            </Badge>
          )}
          {categories?.map((category) => (
            <Badge key={category} variant="outline">
              {category}
            </Badge>
          ))}
        </div>
      )}

      {offering ? (
        <div className="mt-6 rounded-xl border bg-surface/60 p-5">
          <h3 className="font-heading text-lg font-semibold text-navy">
            Offering Services
          </h3>
          {offering.description && (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {offering.description}
            </p>
          )}
          {offering.services.length > 0 && (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {offering.services.map((service) => (
                <li
                  key={service}
                  className="flex items-start gap-2 text-sm text-navy"
                >
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-gold"
                    aria-hidden="true"
                  />
                  <span>{service}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </section>
  );
}
