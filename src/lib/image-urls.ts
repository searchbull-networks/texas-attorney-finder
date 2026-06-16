/** Keys commonly used for image URLs in CSV / Google Places payloads */
const IMAGE_URL_KEYS = [
  "link",
  "url",
  "src",
  "image",
  "image_url",
  "href",
  "photo",
  "thumbnail",
] as const;

/**
 * Extract a usable image URL from a string, object, or JSON string.
 * Google Places exports often use { link: "https://..." }.
 */
export function extractImageUrl(item: unknown): string | null {
  if (item === null || item === undefined) return null;

  if (typeof item === "string") {
    const trimmed = item.trim();
    if (!trimmed || trimmed === "[object Object]") return null;

    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        return extractImageUrl(JSON.parse(trimmed));
      } catch {
        // fall through
      }
    }

    if (
      trimmed.startsWith("http://") ||
      trimmed.startsWith("https://") ||
      trimmed.startsWith("//") ||
      trimmed.startsWith("/")
    ) {
      return trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;
    }

    return null;
  }

  if (typeof item === "object") {
    if (Array.isArray(item)) {
      for (const entry of item) {
        const url = extractImageUrl(entry);
        if (url) return url;
      }
      return null;
    }

    const record = item as Record<string, unknown>;
    for (const key of IMAGE_URL_KEYS) {
      const value = record[key];
      if (typeof value === "string" && value.trim()) {
        return extractImageUrl(value);
      }
    }
  }

  return null;
}

/** Collect deduplicated image URLs from mixed string/object arrays */
export function extractImageUrls(items: unknown): string[] {
  if (items === null || items === undefined) return [];

  if (typeof items === "string") {
    const trimmed = items.trim();
    if (!trimmed || trimmed === "[object Object]") return [];

    if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
      try {
        return extractImageUrls(JSON.parse(trimmed));
      } catch {
        const url = extractImageUrl(trimmed);
        return url ? [url] : [];
      }
    }

    const url = extractImageUrl(trimmed);
    return url ? [url] : [];
  }

  if (!Array.isArray(items)) {
    const url = extractImageUrl(items);
    return url ? [url] : [];
  }

  const urls: string[] = [];

  for (const item of items) {
    if (typeof item === "string") {
      const trimmed = item.trim();
      if (trimmed === "[object Object]") continue;

      if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
        try {
          urls.push(...extractImageUrls(JSON.parse(trimmed)));
          continue;
        } catch {
          // fall through to single URL extraction
        }
      }
    }

    urls.push(...extractImageUrls(item));
  }

  return [...new Set(urls.filter(Boolean))];
}

/** One URL per line for admin textareas */
export function imageUrlsToText(items: unknown): string {
  return extractImageUrls(items).join("\n");
}

/** Parse admin textarea / comma-separated URLs into string array */
export function textToImageUrls(text: string): string[] | null {
  const items = text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : null;
}

/** Gallery URLs from featured_images.link, images column, and featured_image fallback */
export function getAttorneyGalleryImages(attorney: {
  featured_image?: string | null;
  images?: unknown;
  featured_images?: unknown;
}): string[] {
  const urls = [
    ...extractImageUrls(attorney.featured_images),
    ...extractImageUrls(attorney.images),
  ];

  const featured = extractImageUrl(attorney.featured_image);
  if (featured && !urls.includes(featured)) {
    urls.unshift(featured);
  }

  return urls;
}
