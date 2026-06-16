/** Google Maps Embed API URL for a lat/lng marker */
export function getGoogleMapsEmbedUrl(
  latitude: number,
  longitude: number,
): string {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const coords = `${latitude},${longitude}`;

  if (apiKey) {
    return `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(coords)}&zoom=15`;
  }

  return `https://maps.google.com/maps?q=${coords}&z=15&output=embed`;
}

/** Google Maps embed centered on Texas (homepage) */
export function getTexasMapEmbedUrl(): string {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim();
  const center = "31.9686,-99.9018";
  const zoom = 6;

  if (apiKey) {
    return `https://www.google.com/maps/embed/v1/view?key=${apiKey}&center=${center}&zoom=${zoom}&maptype=roadmap`;
  }

  return `https://maps.google.com/maps?q=Texas,USA&z=${zoom}&output=embed`;
}
