import { MapPin } from "lucide-react";
import { getGoogleMapsEmbedUrl } from "@/lib/google-maps";

interface ListingMapEmbedProps {
  latitude: number;
  longitude: number;
  name: string;
  address?: string | null;
  /** Tailwind height class, e.g. h-48 or h-80 */
  heightClass?: string;
  showHeading?: boolean;
}

/** Google Maps embed for listing location */
export function ListingMapEmbed({
  latitude,
  longitude,
  name,
  address,
  heightClass = "h-80",
  showHeading = false,
}: ListingMapEmbedProps) {
  const mapSrc = getGoogleMapsEmbedUrl(latitude, longitude);

  return (
    <div className={showHeading ? "space-y-4" : undefined}>
      {showHeading && (
        <div>
          <h2 className="font-heading text-2xl font-bold text-navy">Map</h2>
          {address && (
            <p className="mt-2 flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden="true" />
              <span>{address}</span>
            </p>
          )}
        </div>
      )}
      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <iframe
          title={`Map showing ${name}`}
          src={mapSrc}
          className={`${heightClass} w-full border-0`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </div>
  );
}
