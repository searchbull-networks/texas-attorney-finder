import slugify from "slugify";

/**
 * Converts any text into a URL-safe slug.
 * Example: "John Smith Law Firm" → "john-smith-law-firm"
 */
export function toSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    trim: true,
  });
}

/**
 * Builds an SEO-friendly attorney slug from firm name + city.
 * Example: "John Smith Law Firm" + "Houston" → "john-smith-law-firm-houston"
 */
export function generateAttorneySlug(
  name: string,
  city: string | null | undefined,
): string {
  const cityPart = city?.trim() || "texas";
  return toSlug(`${name} ${cityPart}`);
}

/**
 * Builds a city slug for URLs like /city/houston
 */
export function generateCitySlug(cityName: string): string {
  return toSlug(cityName);
}

/**
 * Builds a category slug from a practice area name.
 * Example: "Personal injury attorney" → "personal-injury-attorney"
 */
export function generateCategorySlug(categoryName: string): string {
  return toSlug(categoryName);
}

/**
 * Ensures slugs are unique within a batch by appending -2, -3, etc.
 */
export function ensureUniqueSlug(baseSlug: string, usedSlugs: Set<string>): string {
  let slug = baseSlug;
  let counter = 2;

  while (usedSlugs.has(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  usedSlugs.add(slug);
  return slug;
}
