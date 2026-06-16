import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Globe, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/public/StarRating";
import type { Attorney } from "@/types";

interface AttorneyCardProps {
  attorney: Attorney;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

/** Card used in grids across homepage, city, category, and search pages */
export function AttorneyCard({ attorney }: AttorneyCardProps) {
  const profileUrl = `/listing/${attorney.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* Image */}
      <div className="relative aspect-[16/10] bg-navy/5">
        {attorney.featured_image ? (
          <Image
            src={attorney.featured_image}
            alt={attorney.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy to-navy-light">
            <span className="font-heading text-3xl font-bold text-gold">
              {getInitials(attorney.name)}
            </span>
          </div>
        )}

        {attorney.is_featured && (
          <Badge className="absolute left-3 top-3 bg-gold text-navy hover:bg-gold">
            Featured
          </Badge>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-lg font-semibold leading-tight text-navy">
          <Link href={profileUrl} className="hover:text-navy-light">
            {attorney.name}
          </Link>
        </h3>

        <div className="mt-2">
          <StarRating rating={attorney.rating} reviews={attorney.reviews} size="sm" />
        </div>

        {attorney.main_category && (
          <Badge variant="secondary" className="mt-3 w-fit bg-surface text-navy">
            {attorney.main_category}
          </Badge>
        )}

        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          {attorney.city && (
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0 text-gold" />
              {attorney.city}, TX
            </li>
          )}
          {attorney.phone && (
            <li className="flex items-center gap-2">
              <Phone className="size-4 shrink-0 text-gold" />
              <a href={`tel:${attorney.phone}`} className="hover:text-navy">
                {attorney.phone}
              </a>
            </li>
          )}
          {attorney.website && (
            <li className="flex items-center gap-2 truncate">
              <Globe className="size-4 shrink-0 text-gold" />
              <a
                href={attorney.website}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate hover:text-navy"
              >
                Website
              </a>
            </li>
          )}
        </ul>

        <div className="mt-auto pt-4">
          <Button
            render={<Link href={profileUrl} />}
            className="w-full bg-navy text-white hover:bg-navy-light"
          >
            View Profile
            <ExternalLink className="size-3.5 opacity-70" />
          </Button>
        </div>
      </div>
    </article>
  );
}
