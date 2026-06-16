import { getSiteUrl } from "@/lib/seo";
import type { Attorney, Category, City, JsonValue } from "@/types";

export type SchemaType = "attorney" | "city" | "category" | "home" | "faq";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SchemaMarkupProps {
  type: SchemaType;
  attorney?: Attorney;
  city?: City;
  category?: Category;
  attorneys?: Attorney[];
  faqs?: FaqItem[];
  breadcrumbs?: { name: string; url: string }[];
}

function siteUrl(path = ""): string {
  return `${getSiteUrl()}${path}`;
}

/** WebSite + SearchAction JSON-LD for the homepage */
export function homeSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Texas Attorney Finder",
    url: siteUrl(),
    description: "Find the best attorneys, lawyers and law firms in Texas",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl("/attorneys")}?city={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

/** FAQPage JSON-LD */
export function faqSchema(faqs: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

/** BreadcrumbList JSON-LD */
export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : siteUrl(item.url),
    })),
  };
}

/** LegalService + LocalBusiness + AggregateRating for attorney profiles */
export function attorneySchema(attorney: Attorney) {
  const url = siteUrl(`/listing/${attorney.slug}`);

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": ["LegalService", "LocalBusiness"],
    name: attorney.name,
    url,
    description: attorney.description ?? undefined,
    telephone: attorney.phone ?? undefined,
    image: attorney.featured_image ?? undefined,
    address: attorney.address
      ? {
          "@type": "PostalAddress",
          streetAddress: attorney.address,
          addressLocality: attorney.city ?? undefined,
          addressRegion: attorney.state ?? "TX",
          postalCode: attorney.zip_code ?? undefined,
          addressCountry: "US",
        }
      : undefined,
    geo:
      attorney.latitude && attorney.longitude
        ? {
            "@type": "GeoCoordinates",
            latitude: attorney.latitude,
            longitude: attorney.longitude,
          }
        : undefined,
    areaServed: {
      "@type": "State",
      name: "Texas",
    },
  };

  if (attorney.rating > 0 && attorney.reviews > 0) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: attorney.rating,
      reviewCount: attorney.reviews,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
}

/** Single Review JSON-LD */
export function reviewSchema(
  review: Record<string, unknown>,
  itemName: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "Review",
    itemReviewed: {
      "@type": "LegalService",
      name: itemName,
    },
    author: {
      "@type": "Person",
      name: String(review.author ?? review.name ?? review.reviewer ?? "Anonymous"),
    },
    reviewRating: review.rating
      ? {
          "@type": "Rating",
          ratingValue: review.rating,
          bestRating: 5,
        }
      : undefined,
    reviewBody: String(
      review.review_text ??
        review.text ??
        review.review ??
        review.comment ??
        review.snippet ??
        "",
    ),
    datePublished: review.date ? String(review.date) : undefined,
  };
}

/** Extract review schemas from an attorney's featured_reviews JSONB */
export function attorneyReviewSchemas(attorney: Attorney) {
  if (!attorney.featured_reviews || typeof attorney.featured_reviews !== "object") {
    return [];
  }

  const reviews = Array.isArray(attorney.featured_reviews)
    ? attorney.featured_reviews
    : [attorney.featured_reviews];

  return reviews.slice(0, 3).map((item) =>
    reviewSchema(item as Record<string, unknown>, attorney.name),
  );
}

/** ItemList JSON-LD for city pages */
export function citySchema(city: City, attorneys: Attorney[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Attorneys in ${city.name}, Texas`,
    numberOfItems: attorneys.length,
    itemListElement: attorneys.map((attorney, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: siteUrl(`/listing/${attorney.slug}`),
      name: attorney.name,
    })),
  };
}

/** ItemList JSON-LD for category pages */
export function categorySchema(category: Category, attorneys: Attorney[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Texas ${category.name} Attorneys`,
    numberOfItems: attorneys.length,
    itemListElement: attorneys.map((attorney, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: siteUrl(`/listing/${attorney.slug}`),
      name: attorney.name,
    })),
  };
}

// --- Backward-compatible aliases used elsewhere in the codebase ---

export const buildWebSiteSchema = homeSchema;
export const buildFaqSchema = faqSchema;
export const buildBreadcrumbSchema = breadcrumbSchema;
export const buildAttorneySchema = attorneySchema;
export const buildItemListSchema = (
  attorneys: Attorney[],
  listName: string,
) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: listName,
  numberOfItems: attorneys.length,
  itemListElement: attorneys.map((attorney, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: siteUrl(`/listing/${attorney.slug}`),
    name: attorney.name,
  })),
});
export const buildReviewSchemas = attorneyReviewSchemas;
export const buildCitySchema = (city: City, attorneys: Attorney[]) => [
  citySchema(city, attorneys),
];
export const buildCategorySchema = categorySchema;

/** Resolve all JSON-LD objects for SchemaMarkup component */
export function resolveSchemas(props: SchemaMarkupProps): unknown[] {
  const schemas: unknown[] = [];

  switch (props.type) {
    case "home":
      schemas.push(homeSchema());
      if (props.faqs?.length) {
        schemas.push(faqSchema(props.faqs));
      }
      break;
    case "faq":
      if (props.faqs?.length) {
        schemas.push(faqSchema(props.faqs));
      }
      break;
    case "attorney":
      if (props.attorney) {
        schemas.push(attorneySchema(props.attorney));
        schemas.push(...attorneyReviewSchemas(props.attorney));
      }
      break;
    case "city":
      if (props.city && props.attorneys) {
        schemas.push(citySchema(props.city, props.attorneys));
      }
      break;
    case "category":
      if (props.category && props.attorneys) {
        schemas.push(categorySchema(props.category, props.attorneys));
      }
      break;
  }

  if (props.breadcrumbs?.length) {
    schemas.push(breadcrumbSchema(props.breadcrumbs));
  }

  return schemas;
}

/** Parse a raw review JSONB value for reviewSchema */
export function reviewSchemaFromJson(review: JsonValue, itemName: string) {
  if (!review || typeof review !== "object" || Array.isArray(review)) {
    return null;
  }
  return reviewSchema(review as Record<string, unknown>, itemName);
}
