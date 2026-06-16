import Papa from "papaparse";
import { extractImageUrls } from "@/lib/image-urls";
import type { AttorneyInsert, JsonValue } from "@/types";
import {
  ensureUniqueSlug,
  generateAttorneySlug,
} from "@/lib/slug";

/** One row from the CSV file before cleaning (all values are strings). */
export type RawCsvRow = Record<string, string>;

/** A single row that failed validation or parsing. */
export interface CsvRowError {
  /** 1-based row number in the CSV (excluding header). */
  row: number;
  place_id?: string;
  name?: string;
  message: string;
}

/** Progress updates while parsing a file (for UI progress bars). */
export interface CsvParseProgress {
  phase: "parsing" | "cleaning";
  processed: number;
  total: number;
  percent: number;
  message: string;
}

/** Final result returned after parsing a CSV. */
export interface CsvParseResult {
  /** Cleaned rows ready to POST to /api/import */
  attorneys: AttorneyInsert[];
  /** Rows that could not be parsed */
  errors: CsvRowError[];
  /** Total data rows in the file (excluding header) */
  totalRows: number;
  /** Successfully parsed rows */
  parsedCount: number;
  /** Failed rows */
  errorCount: number;
}

/** Expected column names in the attorney CSV export. */
export const CSV_COLUMNS = [
  "place_id",
  "name",
  "description",
  "link",
  "reviews",
  "rating",
  "website",
  "phone",
  "featured_image",
  "main_category",
  "categories",
  "workday_timing",
  "closed_on",
  "address",
  "reviews_per_rating",
  "reviews_link",
  "coordinates",
  "plus_code",
  "detailed_address",
  "cid",
  "about",
  "hours",
  "most_popular_times",
  "popular_times",
  "image_count",
  "images",
  "featured_images",
  "featured_reviews",
  "query",
  "detailed_reviews",
] as const;

/**
 * Safely parse a JSON string. Returns null if empty or malformed
 * instead of throwing — CSV exports often contain broken JSON.
 */
export function safeJsonParse(value: string | undefined | null): JsonValue | null {
  if (!value || value.trim() === "") {
    return null;
  }

  const trimmed = value.trim();

  try {
    return JSON.parse(trimmed) as JsonValue;
  } catch {
    // Some exports use single quotes instead of double quotes
    try {
      const normalized = trimmed
        .replace(/'/g, '"')
        .replace(/,\s*}/g, "}")
        .replace(/,\s*]/g, "]");
      return JSON.parse(normalized) as JsonValue;
    } catch {
      return null;
    }
  }
}

/** Convert a string to an integer, defaulting to 0. */
function toInteger(value: string | undefined | null): number {
  if (!value || value.trim() === "") {
    return 0;
  }

  const parsed = Number.parseInt(value.replace(/,/g, ""), 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Convert a string to a decimal number, defaulting to 0. */
function toDecimal(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed =
    typeof value === "number" ? value : Number.parseFloat(String(value));

  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Parse coordinates from JSON or "lat,lng" text into separate decimals.
 * Examples:
 *   {"latitude": 29.76, "longitude": -95.36}
 *   29.7604,-95.3698
 */
export function parseCoordinates(value: string | undefined | null): {
  latitude: number | null;
  longitude: number | null;
} {
  if (!value || value.trim() === "") {
    return { latitude: null, longitude: null };
  }

  const trimmed = value.trim();

  if (trimmed.startsWith("{")) {
    const parsed = safeJsonParse(trimmed);

    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const record = parsed as Record<string, unknown>;
      const latitude = toDecimal(record.latitude ?? record.lat);
      const longitude = toDecimal(
        record.longitude ?? record.lng ?? record.lon,
      );

      return { latitude, longitude };
    }
  }

  const parts = trimmed.split(",").map((part) => part.trim());

  if (parts.length >= 2) {
    return {
      latitude: toDecimal(parts[0]),
      longitude: toDecimal(parts[1]),
    };
  }

  return { latitude: null, longitude: null };
}

/**
 * Extract city and ZIP from a Texas address string.
 * Handles formats like:
 *   "123 Main St, Houston, TX 77002"
 *   "456 Oak Ave, Austin, TX 78701, USA"
 */
export function parseTexasAddress(address: string | undefined | null): {
  city: string | null;
  zip_code: string | null;
  state: string;
} {
  const state = "Texas";

  if (!address || address.trim() === "") {
    return { city: null, zip_code: null, state };
  }

  const trimmed = address.trim();

  // ZIP: TX 77002 or TX 77002-1234
  const zipMatch = trimmed.match(/\bTX\s+(\d{5})(?:-\d{4})?\b/i);
  const zip_code = zipMatch?.[1] ?? null;

  // City immediately before ", TX"
  const cityMatch = trimmed.match(/,\s*([^,]+?),\s*TX(?:\s+\d{5})?\b/i);
  let city = cityMatch?.[1]?.trim() ?? null;

  // Fallback: if detailed_address JSON was not used, try second-to-last segment
  if (!city) {
    const segments = trimmed.split(",").map((segment) => segment.trim());
    if (segments.length >= 3) {
      city = segments[segments.length - 2]?.replace(/\bTX\b.*$/i, "").trim() || null;
    }
  }

  return { city, zip_code, state };
}

/**
 * Parse image columns — supports URL strings and objects like { link: "..." }.
 */
export function parseImageArray(
  value: string | undefined | null,
): string[] | null {
  if (!value || value.trim() === "") {
    return null;
  }

  const trimmed = value.trim();

  if (trimmed.startsWith("[")) {
    const parsed = safeJsonParse(trimmed);

    if (Array.isArray(parsed)) {
      const urls = extractImageUrls(parsed);
      return urls.length > 0 ? urls : null;
    }
  }

  if (trimmed.startsWith("{")) {
    const parsed = safeJsonParse(trimmed);
    const urls = extractImageUrls(parsed);
    return urls.length > 0 ? urls : null;
  }

  const urls = extractImageUrls(
    trimmed.split(/[,|]/).map((item) => item.trim()).filter(Boolean),
  );

  return urls.length > 0 ? urls : null;
}

/**
 * Parse comma-separated or JSON array strings into string[].
 */
export function parseStringArray(
  value: string | undefined | null,
): string[] | null {
  if (!value || value.trim() === "") {
    return null;
  }

  const trimmed = value.trim();

  if (trimmed.startsWith("[")) {
    const parsed = safeJsonParse(trimmed);

    if (Array.isArray(parsed)) {
      const items = parsed
        .map((item) => String(item).trim())
        .filter(Boolean);

      return items.length > 0 ? items : null;
    }
  }

  const items = trimmed
    .split(/[,|]/)
    .map((item) => item.trim())
    .filter(Boolean);

  return items.length > 0 ? items : null;
}

/** Parse categories column (comma-separated or JSON array). */
export function parseCategories(
  value: string | undefined | null,
): string[] | null {
  return parseStringArray(value);
}

/** Try to read city from detailed_address JSON if the address string failed. */
function cityFromDetailedAddress(
  detailedAddress: JsonValue | null,
): string | null {
  if (!detailedAddress || typeof detailedAddress !== "object") {
    return null;
  }

  if (Array.isArray(detailedAddress)) {
    return null;
  }

  const record = detailedAddress as Record<string, unknown>;
  const city = record.city ?? record.locality ?? record.town;

  return typeof city === "string" && city.trim() ? city.trim() : null;
}

/** Try to read zip from detailed_address JSON. */
function zipFromDetailedAddress(
  detailedAddress: JsonValue | null,
): string | null {
  if (!detailedAddress || typeof detailedAddress !== "object") {
    return null;
  }

  if (Array.isArray(detailedAddress)) {
    return null;
  }

  const record = detailedAddress as Record<string, unknown>;
  const zip = record.postal_code ?? record.zip ?? record.zip_code;

  return typeof zip === "string" && zip.trim() ? zip.trim() : null;
}

/**
 * Convert one raw CSV row into an AttorneyInsert object.
 * Returns null if the row is invalid (caller records the error).
 */
export function parseCsvRow(
  row: RawCsvRow,
  rowNumber: number,
  usedSlugs: Set<string>,
): { attorney: AttorneyInsert | null; error: CsvRowError | null } {
  const name = row.name?.trim();

  if (!name) {
    return {
      attorney: null,
      error: {
        row: rowNumber,
        place_id: row.place_id,
        message: "Missing required field: name",
      },
    };
  }

  const place_id = row.place_id?.trim() || null;

  if (!place_id) {
    return {
      attorney: null,
      error: {
        row: rowNumber,
        name,
        message: "Missing required field: place_id (needed for upsert)",
      },
    };
  }

  const address = row.address?.trim() || null;
  const detailed_address = safeJsonParse(row.detailed_address);
  const addressParts = parseTexasAddress(address);

  let city = addressParts.city;
  let zip_code = addressParts.zip_code;

  if (!city) {
    city = cityFromDetailedAddress(detailed_address);
  }

  if (!zip_code) {
    zip_code = zipFromDetailedAddress(detailed_address);
  }

  const { latitude, longitude } = parseCoordinates(row.coordinates);
  const baseSlug = generateAttorneySlug(name, city);
  const slug = ensureUniqueSlug(baseSlug, usedSlugs);

  const rating = toDecimal(row.rating) ?? 0;
  const reviews = toInteger(row.reviews);
  const image_count = toInteger(row.image_count);

  const attorney: AttorneyInsert = {
    place_id,
    name,
    slug,
    description: row.description?.trim() || null,
    link: row.link?.trim() || null,
    reviews,
    rating,
    website: row.website?.trim() || null,
    phone: row.phone?.trim() || null,
    featured_image: row.featured_image?.trim() || null,
    main_category: row.main_category?.trim() || null,
    categories: parseCategories(row.categories),
    workday_timing: row.workday_timing?.trim() || null,
    closed_on: row.closed_on?.trim() || null,
    address,
    city,
    state: addressParts.state,
    zip_code,
    reviews_per_rating: safeJsonParse(row.reviews_per_rating),
    reviews_link: row.reviews_link?.trim() || null,
    latitude,
    longitude,
    plus_code: row.plus_code?.trim() || null,
    detailed_address,
    cid: row.cid?.trim() || null,
    about: safeJsonParse(row.about),
    hours: safeJsonParse(row.hours),
    most_popular_times: safeJsonParse(row.most_popular_times),
    popular_times: safeJsonParse(row.popular_times),
    image_count,
    images: parseImageArray(row.images),
    featured_images: parseImageArray(row.featured_images),
    featured_reviews: safeJsonParse(row.featured_reviews),
    query: row.query?.trim() || null,
    detailed_reviews: safeJsonParse(row.detailed_reviews),
    status: "draft",
    is_featured: false,
    is_verified: false,
    published_at: null,
  };

  return { attorney, error: null };
}

/**
 * Parse an array of raw CSV rows (after Papa Parse) into AttorneyInsert[].
 */
export function parseAttorneyCsvRows(rows: RawCsvRow[]): CsvParseResult {
  const attorneys: AttorneyInsert[] = [];
  const errors: CsvRowError[] = [];
  const usedSlugs = new Set<string>();

  rows.forEach((row, index) => {
    const rowNumber = index + 1;
    const { attorney, error } = parseCsvRow(row, rowNumber, usedSlugs);

    if (error) {
      errors.push(error);
      return;
    }

    if (attorney) {
      attorneys.push(attorney);
    }
  });

  return {
    attorneys,
    errors,
    totalRows: rows.length,
    parsedCount: attorneys.length,
    errorCount: errors.length,
  };
}

/**
 * Parse a CSV File using Papa Parse, then clean every row.
 * Calls onProgress as rows are processed so the UI can show a progress bar.
 */
export function parseAttorneyCsvFile(
  file: File,
  onProgress?: (progress: CsvParseProgress) => void,
): Promise<CsvParseResult> {
  return new Promise((resolve, reject) => {
    const rawRows: RawCsvRow[] = [];
    let metaFields: string[] = [];

    onProgress?.({
      phase: "parsing",
      processed: 0,
      total: 0,
      percent: 0,
      message: "Reading CSV file…",
    });

    Papa.parse<RawCsvRow>(file, {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (header) => header.trim(),
      step: (results, parser) => {
        rawRows.push(results.data);
        metaFields = results.meta.fields ?? metaFields;

        if (rawRows.length % 25 === 0) {
          onProgress?.({
            phase: "parsing",
            processed: rawRows.length,
            total: rawRows.length,
            percent: 50,
            message: `Read ${rawRows.length} rows…`,
          });
        }

        // Yield for very large files so the UI stays responsive
        if (rawRows.length % 500 === 0) {
          parser.pause();
          setTimeout(() => parser.resume(), 0);
        }
      },
      complete: () => {
        onProgress?.({
          phase: "cleaning",
          processed: 0,
          total: rawRows.length,
          percent: 60,
          message: "Cleaning and validating rows…",
        });

        const missingColumns = CSV_COLUMNS.filter(
          (column) => !metaFields.includes(column),
        );

        if (missingColumns.length > 0) {
          reject(
            new Error(
              `CSV is missing required columns: ${missingColumns.join(", ")}`,
            ),
          );
          return;
        }

        const result = parseAttorneyCsvRows(rawRows);

        onProgress?.({
          phase: "cleaning",
          processed: result.totalRows,
          total: result.totalRows,
          percent: 100,
          message: `Done — ${result.parsedCount} ready, ${result.errorCount} errors`,
        });

        resolve(result);
      },
      error: (error) => {
        reject(new Error(error.message || "Failed to parse CSV file"));
      },
    });
  });
}
