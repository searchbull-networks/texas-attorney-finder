import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/public/StarRating";
import type { TopRatedAttorney } from "@/data/top-rated-attorneys";

interface TopRatedAttorneyCardProps {
  attorney: TopRatedAttorney;
}

/** Homepage top-rated card — uses static local images only */
export function TopRatedAttorneyCard({ attorney }: TopRatedAttorneyCardProps) {
  const profileUrl = `/listing/${attorney.slug}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[16/10] bg-navy/5">
        <Image
          src={attorney.image}
          alt={attorney.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-lg font-semibold leading-tight text-navy">
          <Link href={profileUrl} className="hover:text-navy-light">
            {attorney.name}
          </Link>
        </h3>

        <div className="mt-2">
          <StarRating
            rating={attorney.rating}
            reviews={attorney.reviews}
            size="sm"
          />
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
