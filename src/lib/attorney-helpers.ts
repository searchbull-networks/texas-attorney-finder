import type { Attorney, JsonValue } from "@/types";
import { extractImageUrls, getAttorneyGalleryImages } from "@/lib/image-urls";
import { generateCategorySlug, generateCitySlug } from "@/lib/slug";

/** Parsed business hours row for display table */
export interface HoursRow {
  day: string;
  hours: string;
}

/** Star rating breakdown for bar chart */
export interface RatingBreakdown {
  star: number;
  count: number;
}

/** Normalized review object for display */
export interface DisplayReview {
  author: string;
  rating: number;
  text: string;
  date?: string;
}

/** Extract displayable hours from JSONB hours field */
export function parseHours(hours: JsonValue | null): HoursRow[] {
  if (!hours || typeof hours !== "object") {
    return [];
  }

  if (Array.isArray(hours)) {
    return hours.map((item, index) => {
      if (typeof item === "object" && item !== null) {
        const row = item as Record<string, unknown>;
        return {
          day: String(row.day ?? row.name ?? `Day ${index + 1}`),
          hours: String(row.hours ?? row.time ?? row.value ?? "Closed"),
        };
      }
      return { day: `Day ${index + 1}`, hours: String(item) };
    });
  }

  const record = hours as Record<string, unknown>;
  return Object.entries(record).map(([day, value]) => ({
    day: day.charAt(0).toUpperCase() + day.slice(1),
    hours: typeof value === "string" ? value : JSON.stringify(value),
  }));
}

/** Parse reviews_per_rating object: { "1": 0, "5": 2 } */
export function parseReviewsPerRating(
  data: JsonValue | null,
): RatingBreakdown[] {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return [5, 4, 3, 2, 1].map((star) => ({ star, count: 0 }));
  }

  const record = data as Record<string, unknown>;

  return [5, 4, 3, 2, 1].map((star) => {
    const raw = record[String(star)] ?? record[star];
    const count = Number(raw);
    return { star, count: Number.isFinite(count) ? count : 0 };
  });
}

/** Total reviews from breakdown (fallback if reviews column is 0) */
export function totalFromBreakdown(breakdown: RatingBreakdown[]): number {
  return breakdown.reduce((sum, row) => sum + row.count, 0);
}

/** Extract reviews from featured_reviews JSONB */
export function parseReviews(
  featuredReviews: JsonValue | null,
  limit?: number,
): DisplayReview[] {
  if (!featuredReviews) return [];

  const list = Array.isArray(featuredReviews)
    ? featuredReviews
    : [featuredReviews];

  const parsed = list.map((item) => {
    const r = item as Record<string, unknown>;
    return {
      author: String(r.author ?? r.name ?? r.reviewer ?? "Anonymous"),
      rating: Number(r.rating ?? r.stars ?? 5),
      text: String(
        r.review_text ?? r.text ?? r.review ?? r.comment ?? r.snippet ?? "",
      ),
      date: r.date ? String(r.date) : undefined,
    };
  }).filter((r) => r.text.trim() || r.rating > 0);

  return limit ? parsed.slice(0, limit) : parsed;
}

/** Gallery URLs — featured_images.link first, then images, then featured_image */
export function getGalleryImages(
  images: unknown,
  featuredImages?: unknown,
  featuredImage?: string | null,
): string[] {
  if (featuredImage !== undefined) {
    return getAttorneyGalleryImages({
      featured_image: featuredImage,
      images,
      featured_images: featuredImages,
    });
  }

  return [
    ...extractImageUrls(featuredImages),
    ...extractImageUrls(images),
  ];
}

/** Standard week order for business hours display */
export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const DAY_ALIASES: Record<string, string> = {
  mon: "Monday",
  monday: "Monday",
  tue: "Tuesday",
  tues: "Tuesday",
  tuesday: "Tuesday",
  wed: "Wednesday",
  weds: "Wednesday",
  wednesday: "Wednesday",
  thu: "Thursday",
  thur: "Thursday",
  thurs: "Thursday",
  thursday: "Thursday",
  fri: "Friday",
  friday: "Friday",
  sat: "Saturday",
  saturday: "Saturday",
  sun: "Sunday",
  sunday: "Sunday",
};

function normalizeDayName(day: string): string {
  const key = day.trim().toLowerCase().replace(/\./g, "");
  return DAY_ALIASES[key] ?? day.charAt(0).toUpperCase() + day.slice(1).toLowerCase();
}

function addClosedDay(closed: Set<string>, value: string): void {
  const trimmed = value.trim();
  if (!trimmed) return;

  const normalized = normalizeDayName(trimmed);
  if (WEEKDAYS.includes(normalized as (typeof WEEKDAYS)[number])) {
    closed.add(normalized);
    return;
  }

  for (const day of WEEKDAYS) {
    if (trimmed.toLowerCase().includes(day.toLowerCase())) {
      closed.add(day);
    }
  }
}

function isOpenAllDaysText(value: string): boolean {
  const lower = value.trim().toLowerCase();
  return (
    lower.includes("open all") ||
    lower.includes("open 24") ||
    lower === "none" ||
    lower === "n/a"
  );
}

export interface ParsedClosedOn {
  openAllDays: boolean;
  closedDays: Set<string>;
}

/** Parse closed_on — supports JSON arrays, plain text, and "Open All Days" */
export function parseClosedOn(
  closedOn: string | null | undefined,
): ParsedClosedOn {
  if (!closedOn?.trim()) {
    return { openAllDays: false, closedDays: new Set() };
  }

  const trimmed = closedOn.trim();

  if (isOpenAllDaysText(trimmed)) {
    return { openAllDays: true, closedDays: new Set() };
  }

  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as JsonValue;

      if (Array.isArray(parsed)) {
        if (parsed.some((item) => isOpenAllDaysText(String(item)))) {
          return { openAllDays: true, closedDays: new Set() };
        }

        const closedDays = new Set<string>();
        for (const item of parsed) {
          addClosedDay(closedDays, String(item));
        }
        return { openAllDays: false, closedDays };
      }

      if (parsed && typeof parsed === "object") {
        const closedDays = new Set<string>();
        for (const [key, value] of Object.entries(parsed)) {
          if (value === true || value === "closed") {
            addClosedDay(closedDays, key);
          }
        }
        return { openAllDays: false, closedDays };
      }
    } catch {
      // Fall through to plain-text parsing
    }
  }

  const closedDays = new Set<string>();
  const parts = trimmed.split(/[,;&/|]+|\band\b/i);

  for (const part of parts) {
    const partTrimmed = part.trim().replace(/^[\["']+|[\]"']+$/g, "");
    if (!partTrimmed || isOpenAllDaysText(partTrimmed)) continue;
    addClosedDay(closedDays, partTrimmed);
  }

  return { openAllDays: false, closedDays };
}

/** @deprecated Use parseClosedOn — kept for compatibility */
export function parseClosedDays(closedOn: string | null | undefined): Set<string> {
  return parseClosedOn(closedOn).closedDays;
}

/**
 * Build a full Mon–Sun schedule using workday_timing and closed_on.
 * - closed_on ["Saturday","Sunday"] → those days show Closed
 * - closed_on "Open All Days" → all days use workday_timing
 * - Open days use workday_timing; per-day hours JSON is a fallback only
 */
export function buildWeeklyHoursSchedule(
  workdayTiming: string | null | undefined,
  closedOn: string | null | undefined,
  hours: JsonValue | null,
): HoursRow[] {
  const { closedDays } = parseClosedOn(closedOn);
  const defaultTiming = workdayTiming?.trim() || null;

  const hoursFromJson = parseHours(hours);
  const hoursByDay = new Map(
    hoursFromJson.map((row) => [normalizeDayName(row.day), row.hours]),
  );

  return WEEKDAYS.map((day) => {
    if (closedDays.has(day)) {
      return { day, hours: "Closed" };
    }
    if (defaultTiming) {
      return { day, hours: defaultTiming };
    }
    const jsonHours = hoursByDay.get(day);
    if (jsonHours) {
      return { day, hours: jsonHours };
    }
    return { day, hours: "Hours not available" };
  });
}

/** Whether sidebar business hours should render */
export function hasBusinessHours(attorney: Attorney): boolean {
  return Boolean(
    attorney.workday_timing?.trim() ||
      attorney.closed_on?.trim() ||
      parseHours(attorney.hours).length > 0,
  );
}

function hasJsonContent(value: JsonValue | null): boolean {
  if (!value) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "object") return Object.keys(value).length > 0;
  return false;
}

/** Whether Hours & Availability section has any content (popular times) */
export function hasHoursAvailability(attorney: Attorney): boolean {
  return Boolean(
    hasJsonContent(attorney.popular_times) ||
      hasJsonContent(attorney.most_popular_times),
  );
}

/** Human-readable lines from popular_times / most_popular_times JSON */
export function parsePopularTimesLines(data: JsonValue | null): string[] {
  if (!data) return [];

  if (typeof data === "string" && data.trim()) {
    return [data.trim()];
  }

  if (Array.isArray(data)) {
    return data.map((item) => String(item));
  }

  if (typeof data === "object") {
    return Object.entries(data as Record<string, unknown>).map(([key, value]) => {
      if (typeof value === "string") return `${key}: ${value}`;
      if (typeof value === "object" && value !== null) {
        return `${key}: ${JSON.stringify(value)}`;
      }
      return `${key}: ${String(value)}`;
    });
  }

  return [];
}

/** About text from description or about JSONB (ignores Google Places attribute arrays) */
export function getAboutText(
  description: string | null,
  about: JsonValue | null,
): string {
  if (description?.trim()) return description.trim();

  if (typeof about === "string" && about.trim()) return about.trim();

  if (about && typeof about === "object" && !Array.isArray(about)) {
    const record = about as Record<string, unknown>;
    const summary = record.summary ?? record.description ?? record.text;
    if (typeof summary === "string" && summary.trim()) return summary.trim();
  }

  return "";
}

/** Full About section copy — uses DB text or a generated fallback */
export function getListingAboutText(attorney: Attorney): string {
  const fromDb = getAboutText(attorney.description, attorney.about);
  if (fromDb) return fromDb;

  const name = attorney.name;
  const city = attorney.city ?? "Texas";
  const main = attorney.main_category ?? "legal services";
  const entity = getEntityType(name);

  return `${name} is a trusted ${main.toLowerCase()} ${entity} serving clients in ${city}, Texas. ${name} provides dedicated legal representation, personalized guidance, and responsive client service for individuals and businesses. Whether you need advice, document preparation, or full representation, ${name} is available to help you understand your options and move your matter forward with confidence.`;
}

const LAW_FIRM_PATTERN =
  /\b(llp|llc|pllc|l\.l\.p\.|l\.l\.c\.|p\.c\.|pc|law firm|law group|law office|attorneys at law|& associates|and associates|legal group|legal services)\b/i;

/** Rating-based personalized traits for listing introductions */
const RATING_TRAITS: { min: number; trait: string }[] = [
  {
    min: 4.8,
    trait: "exceptional client communication and unwavering dedication",
  },
  {
    min: 4.5,
    trait: "responsive service and strong legal expertise",
  },
  {
    min: 4.0,
    trait: "dependable representation and practical legal guidance",
  },
  {
    min: 3.5,
    trait: "accessible, client-focused legal support",
  },
  {
    min: 3.0,
    trait: "a commitment to understanding each client's unique needs",
  },
  {
    min: 0,
    trait: "personalized attention to every case",
  },
];

const TEXAS_METRO_REGIONS: Record<string, string> = {
  houston: "Greater Houston",
  dallas: "Dallas-Fort Worth",
  "fort worth": "Dallas-Fort Worth",
  arlington: "Dallas-Fort Worth",
  plano: "Dallas-Fort Worth",
  irving: "Dallas-Fort Worth",
  austin: "Central Texas",
  "san antonio": "South Central Texas",
  "el paso": "West Texas",
  lubbock: "West Texas",
  amarillo: "Panhandle",
  "corpus christi": "Coastal Texas",
  mcallen: "Rio Grande Valley",
  brownsville: "Rio Grande Valley",
  waco: "Central Texas",
  tyler: "East Texas",
  beaumont: "Southeast Texas",
  laredo: "South Texas",
};

function getEntityType(name: string): "law firm" | "attorney" | "lawyer" {
  if (LAW_FIRM_PATTERN.test(name)) return "law firm";
  if (name.split(/\s+/).length <= 3 && !name.includes("&")) return "lawyer";
  return "attorney";
}

function getSurroundingRegion(city: string): string {
  const key = city.trim().toLowerCase();
  return TEXAS_METRO_REGIONS[key] ?? `Greater ${city}`;
}

export interface CategoryLink {
  name: string;
  slug: string;
}

export type IntroductionPart =
  | { type: "text"; value: string }
  | { type: "category"; name: string; slug: string }
  | { type: "city"; name: string; slug: string }
  | { type: "website"; label: string; url: string };

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Main category only — used for introduction internal links */
export function getAttorneyCategoryLinks(attorney: Attorney): CategoryLink[] {
  const main = attorney.main_category?.trim();
  if (!main) return [];

  return [{ name: main, slug: generateCategorySlug(main) }];
}

/** Tracks which optional intro links have already been used */
interface IntroLinkState {
  websiteLinked: boolean;
}

function normalizeWebsiteUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function appendLinkedTextParts(
  parts: IntroductionPart[],
  text: string,
  categories: CategoryLink[],
  website: string | null,
  state: IntroLinkState,
): void {
  if (!text) return;

  interface Match {
    start: number;
    end: number;
    part: IntroductionPart;
  }

  const matches: Match[] = [];
  const normalizedWebsite = website ? normalizeWebsiteUrl(website) : null;

  for (const category of categories) {
    const regex = new RegExp(`\\b${escapeRegExp(category.name)}\\b`, "gi");
    for (const match of text.matchAll(regex)) {
      if (match.index === undefined) continue;
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        part: {
          type: "category",
          name: match[0],
          slug: category.slug,
        },
      });
    }
  }

  if (normalizedWebsite && !state.websiteLinked) {
    const websiteMatches: Match[] = [];

    for (const match of text.matchAll(/https?:\/\/[^\s)]+/gi)) {
      if (match.index === undefined) continue;
      websiteMatches.push({
        start: match.index,
        end: match.index + match[0].length,
        part: { type: "website", label: match[0], url: normalizedWebsite },
      });
    }

    for (const match of text.matchAll(/\bwww\.[^\s)]+/gi)) {
      if (match.index === undefined) continue;
      websiteMatches.push({
        start: match.index,
        end: match.index + match[0].length,
        part: { type: "website", label: match[0], url: normalizedWebsite },
      });
    }

    const host = formatWebsiteHost(normalizedWebsite);
    const hostRegex = new RegExp(`\\b${escapeRegExp(host)}\\b`, "gi");
    for (const match of text.matchAll(hostRegex)) {
      if (match.index === undefined) continue;
      websiteMatches.push({
        start: match.index,
        end: match.index + match[0].length,
        part: { type: "website", label: match[0], url: normalizedWebsite },
      });
    }

    const wwwHost = host.startsWith("www.") ? host : `www.${host}`;
    const wwwRegex = new RegExp(`\\b${escapeRegExp(wwwHost)}\\b`, "gi");
    for (const match of text.matchAll(wwwRegex)) {
      if (match.index === undefined) continue;
      websiteMatches.push({
        start: match.index,
        end: match.index + match[0].length,
        part: { type: "website", label: match[0], url: normalizedWebsite },
      });
    }

    for (const match of text.matchAll(/\bwebsite\b/gi)) {
      if (match.index === undefined) continue;
      websiteMatches.push({
        start: match.index,
        end: match.index + match[0].length,
        part: { type: "website", label: match[0], url: normalizedWebsite },
      });
    }

    if (websiteMatches.length > 0) {
      websiteMatches.sort((a, b) => a.start - b.start);
      matches.push(websiteMatches[0]);
    }
  }

  matches.sort((a, b) => a.start - b.start || b.end - a.end);

  const nonOverlapping: Match[] = [];
  let cursor = 0;
  for (const match of matches) {
    if (match.start < cursor) continue;
    nonOverlapping.push(match);
    cursor = match.end;
  }

  let index = 0;
  for (const match of nonOverlapping) {
    if (match.start > index) {
      parts.push({ type: "text", value: text.slice(index, match.start) });
    }
    parts.push(match.part);
    if (match.part.type === "website") state.websiteLinked = true;
    index = match.end;
  }

  if (index < text.length) {
    parts.push({ type: "text", value: text.slice(index) });
  }
}

function appendWebsiteFallback(
  parts: IntroductionPart[],
  website: string | null,
  state: IntroLinkState,
): void {
  if (!website?.trim() || state.websiteLinked) return;

  const url = normalizeWebsiteUrl(website);
  const host = formatWebsiteHost(url);

  parts.push({ type: "text", value: " For more information, visit " });
  parts.push({ type: "website", label: host, url });
  parts.push({ type: "text", value: "." });
  state.websiteLinked = true;
}

function getPracticeAreaPhrase(attorney: Attorney): string {
  const main = attorney.main_category?.trim();
  const extras = (attorney.categories ?? []).filter(
    (category) => category?.trim() && category !== main,
  );
  const areas = main ? [main, ...extras] : extras;
  const pick = areas.slice(0, 3).map((area) => area.toLowerCase());

  if (pick.length === 0) return "comprehensive legal counsel";
  if (pick.length === 1) return pick[0];
  if (pick.length === 2) return `${pick[0]} and ${pick[1]}`;
  return `${pick[0]}, ${pick[1]}, and ${pick[2]}`;
}

function appendPracticeAreaParts(parts: IntroductionPart[], attorney: Attorney): void {
  parts.push({ type: "text", value: getPracticeAreaPhrase(attorney) });
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .match(/[^.!?]+[.!?]+/g)
    ?.map((sentence) => sentence.trim()) ?? [text.trim()];
}

function rewriteThirdPerson(text: string, name: string): string {
  const lastName = name.split(/\s+/).pop() ?? name;

  return text
    .replace(/\bWe are\b/g, `${name} is`)
    .replace(/\bwe are\b/g, `${name} is`)
    .replace(/\bWe're\b/g, `${name} is`)
    .replace(/\bwe're\b/g, `${name} is`)
    .replace(/\bWe have\b/g, `${name} has`)
    .replace(/\bwe have\b/g, `${name} has`)
    .replace(/\bWe provide\b/g, `${name} provides`)
    .replace(/\bwe provide\b/g, `${name} provides`)
    .replace(/\bWe offer\b/g, `${name} offers`)
    .replace(/\bwe offer\b/g, `${name} offers`)
    .replace(/\bWe\b/g, name)
    .replace(/\bwe\b/g, name)
    .replace(/\bOur\b/g, "Their")
    .replace(/\bour\b/g, "their")
    .replace(/\bI am\b/g, `${name} is`)
    .replace(/\bI'm\b/g, `${name} is`)
    .replace(/\bI have\b/g, `${name} has`)
    .replace(/\bI provide\b/g, `${name} provides`)
    .replace(/\bI offer\b/g, `${name} offers`)
    .replace(/\bMy\b/g, "Their")
    .replace(/\bmy\b/g, "their")
    .replace(/\bI\b/g, name)
    .replace(/\bme\b/g, lastName)
    .replace(/\s+/g, " ")
    .trim();
}

function getIntroDescriptionSentences(
  attorney: Attorney,
  name: string,
): string {
  const source = getAboutText(attorney.description, attorney.about);

  if (source) {
    const sentences = splitSentences(source).slice(0, 2);
    return rewriteThirdPerson(sentences.join(" "), name);
  }

  const city = attorney.city ?? "Texas";
  const main = attorney.main_category ?? "legal services";
  const entity = getEntityType(name);

  return `${name} provides dedicated ${main.toLowerCase()} representation and personalized legal guidance to clients throughout ${city} and nearby communities. As a trusted ${entity} in ${city}, Texas, ${name} helps individuals and businesses navigate complex legal matters with clarity and confidence.`;
}

function getRatingTrait(rating: number): string {
  if (rating <= 0) {
    return "personalized client service and professional legal counsel";
  }

  for (const row of RATING_TRAITS) {
    if (rating >= row.min) return row.trait;
  }

  return RATING_TRAITS[RATING_TRAITS.length - 1].trait;
}

function buildRatingSentence(
  attorney: Attorney,
  reviewTotal: number,
  trait: string,
  name: string,
  locationLabel: string,
): string {
  if (attorney.rating > 0 && reviewTotal > 0) {
    return `Known for ${trait}, ${name} has earned ${attorney.rating.toFixed(1)} out of 5 stars from ${reviewTotal.toLocaleString()} verified client reviews, reflecting a strong track record of client satisfaction and legal excellence throughout ${locationLabel}, TX.`;
  }

  if (attorney.rating > 0) {
    return `Known for ${trait}, ${name} holds a ${attorney.rating.toFixed(1)}-star client rating, reflecting a commitment to legal excellence and client satisfaction throughout ${locationLabel}, TX.`;
  }

  return `Known for ${trait}, ${name} serves clients throughout ${locationLabel}, TX with a focus on trusted legal representation and responsive client service.`;
}

/** Dynamic listing introduction as two paragraphs with linkable categories and website */
export function getAttorneyIntroductionParagraphs(
  attorney: Attorney,
  reviewTotal?: number,
): [IntroductionPart[], IntroductionPart[]] {
  const name = attorney.name;
  const cityName = attorney.city ?? "Texas";
  const cityLink = attorney.city?.trim()
    ? { name: attorney.city.trim(), slug: generateCitySlug(attorney.city) }
    : null;
  const mainCategory = attorney.main_category?.trim();
  const entityType = getEntityType(name);
  const region = attorney.city ? getSurroundingRegion(attorney.city) : "Texas";
  const trait = getRatingTrait(attorney.rating);
  const categoryLinks = getAttorneyCategoryLinks(attorney);
  const website = attorney.website?.trim() || null;
  const reviews =
    reviewTotal ??
    (attorney.reviews > 0
      ? attorney.reviews
      : totalFromBreakdown(parseReviewsPerRating(attorney.reviews_per_rating)));

  const linkState: IntroLinkState = { websiteLinked: false };

  const opening: IntroductionPart[] = [
    { type: "text", value: `${name} is a ` },
  ];

  if (mainCategory) {
    opening.push({
      type: "category",
      name: mainCategory.toLowerCase(),
      slug: generateCategorySlug(mainCategory),
    });
    opening.push({ type: "text", value: ` ${entityType} based in ` });
  } else {
    opening.push({
      type: "text",
      value: `legal services ${entityType} based in `,
    });
  }

  if (cityLink) {
    opening.push({ type: "city", name: cityLink.name, slug: cityLink.slug });
    opening.push({ type: "text", value: ", Texas, offering " });
  } else {
    opening.push({ type: "text", value: `${cityName}, Texas, offering ` });
  }

  appendPracticeAreaParts(opening, attorney);

  opening.push({
    type: "text",
    value: ` and a wide range of related legal services to individuals and businesses throughout the surrounding ${region} area.`,
  });

  const closing: IntroductionPart[] = [];

  appendLinkedTextParts(
    closing,
    getIntroDescriptionSentences(attorney, name),
    categoryLinks,
    website,
    linkState,
  );

  closing.push({ type: "text", value: " " });

  appendLinkedTextParts(
    closing,
    buildRatingSentence(attorney, reviews, trait, name, region),
    categoryLinks,
    website,
    linkState,
  );

  appendWebsiteFallback(closing, website, linkState);

  return [opening, closing];
}

/** Flat introduction parts (e.g. metadata fallbacks) */
export function getAttorneyIntroductionParts(
  attorney: Attorney,
  reviewTotal?: number,
): IntroductionPart[] {
  const [opening, closing] = getAttorneyIntroductionParagraphs(
    attorney,
    reviewTotal,
  );
  return [...opening, { type: "text", value: " " }, ...closing];
}

/** Plain-text introduction (e.g. metadata fallbacks) */
export function getAttorneyIntroduction(
  attorney: Attorney,
  reviewTotal?: number,
): string {
  return getAttorneyIntroductionParts(attorney, reviewTotal)
    .map((part) => {
      if (part.type === "text") return part.value;
      if (part.type === "category" || part.type === "city") return part.name;
      return part.label;
    })
    .join("");
}

/** FAQ item for listing pages */
export interface AttorneyFaq {
  question: string;
  answer: string;
}

function clampWords(text: string, max: number): string {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
  if (words.length <= max) return words.join(" ");
  const trimmed = words.slice(0, max).join(" ");
  return trimmed.replace(/[,;:\-–—]+$/, "") + ".";
}

function formatWebsiteHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\/(www\.)?/i, "").split("/")[0] ?? url;
  }
}

function buildServicesFaqAnswer(attorney: Attorney): string {
  const city = attorney.city ?? "Texas";
  const about = getAboutText(attorney.description, attorney.about);
  const main = attorney.main_category;
  const extra = (attorney.categories ?? [])
    .filter((c) => c && c !== main)
    .slice(0, 4);

  if (about) {
    return clampWords(
      `${attorney.name} offers ${main ? `${main} and related ` : ""}legal services in ${city}, Texas. ${about}`,
      50,
    );
  }

  if (main && extra.length > 0) {
    return clampWords(
      `${attorney.name} focuses on ${main} in ${city}, Texas, with practice areas including ${extra.join(", ")}. Review this profile for full service details and consultation options.`,
      50,
    );
  }

  if (main) {
    return clampWords(
      `${attorney.name} provides ${main} legal representation to clients in ${city}, Texas. Their profile lists credentials, client reviews, office hours, and direct contact information for case inquiries.`,
      50,
    );
  }

  return clampWords(
    `${attorney.name} serves clients in ${city}, Texas. Explore this profile for listed practice areas, business hours, ratings, and contact details to determine whether they handle your type of legal matter.`,
    50,
  );
}

function buildContactFaqAnswer(attorney: Attorney): string {
  const channels: string[] = [];

  if (attorney.phone?.trim()) {
    channels.push(`call ${attorney.phone}`);
  }
  if (attorney.website?.trim()) {
    channels.push(`visit ${formatWebsiteHost(attorney.website)}`);
  }
  if (attorney.address?.trim()) {
    channels.push(`visit the office at ${attorney.address}`);
  }

  if (channels.length === 0) {
    return clampWords(
      `${attorney.name} contact details are listed in the sidebar on this profile. Use the available phone, website, or address information to request a consultation about your legal matter in ${attorney.city ?? "Texas"}.`,
      50,
    );
  }

  const joined =
    channels.length === 1
      ? channels[0]
      : `${channels.slice(0, -1).join(", ")}, or ${channels[channels.length - 1]}`;

  return clampWords(
    `To reach ${attorney.name}, you can ${joined}. These details are shown on this profile for scheduling consultations and asking questions about your case.`,
    50,
  );
}

function buildLocationFaqAnswer(attorney: Attorney): string {
  const state = attorney.state ?? "TX";
  const zip = attorney.zip_code ? ` ${attorney.zip_code}` : "";

  if (attorney.address && attorney.city) {
    return clampWords(
      `${attorney.name} is located at ${attorney.address}, ${attorney.city}, ${state}${zip}. The map on this profile shows the exact office location for in-person visits and directions across the ${attorney.city} area.`,
      50,
    );
  }

  if (attorney.city) {
    return clampWords(
      `${attorney.name} serves clients in ${attorney.city}, ${state}. Their office address and interactive map are displayed on this profile to help you confirm location and plan an in-person consultation.`,
      50,
    );
  }

  return clampWords(
    `${attorney.name} serves clients across Texas. Check this profile for the listed office address, city, and map to confirm whether their location is convenient for your legal matter.`,
    50,
  );
}

function buildHoursFaqAnswer(attorney: Attorney): string {
  const city = attorney.city ?? "Texas";
  const timing = attorney.workday_timing?.trim();
  const { closedDays, openAllDays } = parseClosedOn(attorney.closed_on);
  const closedList = [...closedDays];

  if (timing && openAllDays) {
    return clampWords(
      `${attorney.name} is open ${timing} every day of the week according to their listing. Confirm holiday closures by phone before visiting the ${city} office for an in-person appointment.`,
      50,
    );
  }

  if (timing && closedList.length > 0) {
    return clampWords(
      `${attorney.name} is open ${timing} and closed on ${closedList.join(" and ")}. The Business Hours section on this profile shows the full Monday through Sunday schedule for planning calls and office visits.`,
      50,
    );
  }

  if (timing) {
    return clampWords(
      `${attorney.name}'s listed office hours are ${timing} in ${city}, Texas. See the Business Hours sidebar on this profile for closed days and the complete weekly availability breakdown.`,
      50,
    );
  }

  const schedule = buildWeeklyHoursSchedule(
    attorney.workday_timing,
    attorney.closed_on,
    attorney.hours,
  );
  const openDays = schedule
    .filter((row) => row.hours !== "Closed" && row.hours !== "Hours not available")
    .slice(0, 3)
    .map((row) => `${row.day} (${row.hours})`);

  if (openDays.length > 0) {
    return clampWords(
      `${attorney.name} office hours include ${openDays.join("; ")}. The Business Hours section on this profile lists the full weekly schedule, including any days the office is closed.`,
      50,
    );
  }

  return clampWords(
    `${attorney.name} business hours are not fully listed on this profile. Contact the ${city} office directly by phone or website to confirm current availability before scheduling a consultation.`,
    50,
  );
}

function buildRatingFaqAnswer(attorney: Attorney, reviewTotal: number): string {
  const city = attorney.city ?? "Texas";
  const category = attorney.main_category ?? "legal services";
  const featured = parseReviews(attorney.featured_reviews, 1)[0];

  if (attorney.rating > 0 && reviewTotal > 0) {
    let answer = `${attorney.name} has a ${attorney.rating.toFixed(1)}-star rating from ${reviewTotal.toLocaleString()} client reviews`;
    if (featured?.text) {
      answer += `. One reviewer wrote: "${clampWords(featured.text, 12)}"`;
    }
    answer += `, reflecting their ${category} work in ${city}, Texas.`;
    return clampWords(answer, 50);
  }

  if (attorney.rating > 0) {
    return clampWords(
      `${attorney.name} holds a ${attorney.rating.toFixed(1)}-star rating on this profile. Read the featured client reviews and star breakdown below to learn about recent ${category} experiences in ${city}, Texas.`,
      50,
    );
  }

  if (featured?.text) {
    return clampWords(
      `${attorney.name} client feedback on this profile includes: "${clampWords(featured.text, 15)}." Browse the reviews section for more testimonials about their ${category} services in ${city}, Texas.`,
      50,
    );
  }

  return clampWords(
    `${attorney.name} does not yet have published ratings on this profile. Contact the firm directly in ${city}, Texas to ask about experience, case results, and references for ${category} matters.`,
    50,
  );
}

function buildFitFaqAnswer(attorney: Attorney, reviewTotal: number): string {
  const city = attorney.city ?? "Texas";
  const category = attorney.main_category ?? "legal services";
  const about = getAboutText(attorney.description, attorney.about);

  if (about && attorney.rating > 0 && reviewTotal > 0) {
    return clampWords(
      `${attorney.name} may suit ${category} cases in ${city} if their background matches your needs. They average ${attorney.rating.toFixed(1)} stars across ${reviewTotal.toLocaleString()} reviews. ${about}`,
      50,
    );
  }

  if (about) {
    return clampWords(
      `For ${category} matters in ${city}, consider whether ${attorney.name} aligns with your goals. ${about} Schedule a consultation to discuss fees, timeline, and case strategy before hiring.`,
      50,
    );
  }

  if (attorney.rating > 0 && reviewTotal > 0) {
    return clampWords(
      `${attorney.name} averages ${attorney.rating.toFixed(1)} stars from ${reviewTotal.toLocaleString()} reviews for ${category} work in ${city}. Schedule a consultation to discuss your facts, budget, and whether this firm is the right fit.`,
      50,
    );
  }

  return clampWords(
    `Choosing ${attorney.name} for a ${category} matter in ${city} depends on your case facts and budget. Review their profile, then schedule a consultation to discuss experience, fees, and expected outcomes.`,
    50,
  );
}

/** Six listing FAQs with answers built from actual attorney data (35–50 words) */
export function getAttorneyFaqs(attorney: Attorney): AttorneyFaq[] {
  const category = attorney.main_category ?? "legal services";
  const reviewTotal =
    attorney.reviews > 0
      ? attorney.reviews
      : totalFromBreakdown(parseReviewsPerRating(attorney.reviews_per_rating));

  return [
    {
      question: `What services does ${attorney.name} offer?`,
      answer: buildServicesFaqAnswer(attorney),
    },
    {
      question: `How do I contact ${attorney.name}?`,
      answer: buildContactFaqAnswer(attorney),
    },
    {
      question: `Where is ${attorney.name} located?`,
      answer: buildLocationFaqAnswer(attorney),
    },
    {
      question: `What are the business hours for ${attorney.name}?`,
      answer: buildHoursFaqAnswer(attorney),
    },
    {
      question: `How is ${attorney.name} rated by clients?`,
      answer: buildRatingFaqAnswer(attorney, reviewTotal),
    },
    {
      question: `Is ${attorney.name} the right ${category} attorney for my case?`,
      answer: buildFitFaqAnswer(attorney, reviewTotal),
    },
  ];
}
