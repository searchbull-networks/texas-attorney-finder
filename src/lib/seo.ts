import type { Metadata } from "next";
import { getAboutText } from "@/lib/attorney-helpers";
import type { Attorney, Category, City } from "@/types";

export { getAttorneyFaqs } from "@/lib/attorney-helpers";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://texasattorneyfinder.com";

const SITE_NAME = "Texas Attorney Finder";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-default.jpg`;

/** Standard meta tag bundle returned by all generate*Meta helpers */
export interface PageMeta {
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  canonical: string;
}

export interface PageSeoOptions {
  title: string;
  description: string;
  path?: string;
  image?: string | null;
  noIndex?: boolean;
  keywords?: string[];
}

/** Convert a PageMeta object into Next.js Metadata (OG, Twitter, canonical) */
export function pageMetaToMetadata(meta: PageMeta, noIndex = false): Metadata {
  return buildPageMetadata({
    title: meta.title,
    description: meta.description,
    keywords: meta.keywords,
    image: meta.ogImage,
    path: meta.canonical.replace(SITE_URL, "") || "/",
    noIndex,
  });
}

/** Build Next.js Metadata object with Open Graph + Twitter cards */
export function buildPageMetadata(options: PageSeoOptions): Metadata {
  const url = `${SITE_URL}${options.path ?? ""}`;
  const image = options.image ?? DEFAULT_OG_IMAGE;

  return {
    title: options.title,
    description: options.description,
    keywords: options.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: options.title,
      description: options.description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      type: "website",
      images: image
        ? [{ url: image, width: 1200, height: 630, alt: options.title }]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      images: image ? [image] : [],
    },
    robots: options.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export function getSiteUrl(): string {
  return SITE_URL;
}

/** Homepage meta tags */
export function generateHomeMeta(): PageMeta {
  const title = "Texas Attorney Finder | Find Lawyers & Attorneys in Texas";
  const description =
    "Search Texas attorneys by city and practice area. Compare ratings, read reviews, and find the best lawyers and law firms across Texas.";

  return {
    title,
    description,
    keywords: [
      "Texas attorneys",
      "Texas lawyers",
      "find attorney Texas",
      "law firms Texas",
      "Texas attorney directory",
    ],
    ogImage: DEFAULT_OG_IMAGE,
    canonical: SITE_URL,
  };
}

/** Individual attorney listing meta tags */
export function generateAttorneyMeta(attorney: Attorney): PageMeta {
  const city = attorney.city ?? "Texas";
  const title = `${attorney.name} - ${city}, TX Attorney | ${SITE_NAME}`;
  const about = getAboutText(attorney.description, attorney.about);
  const description = truncateDescription(
    about ||
      `${attorney.name} is a ${attorney.main_category ?? "attorney"} in ${city}, Texas. ${attorney.rating}★ from ${attorney.reviews} reviews. View contact info, hours, and client reviews.`,
  );

  return {
    title,
    description,
    keywords: [
      attorney.name,
      `${city} attorney`,
      `${city} lawyer`,
      attorney.main_category ?? "attorney",
      `${attorney.main_category ?? "lawyer"} ${city}`,
    ].filter(Boolean),
    ogImage: attorney.featured_image ?? DEFAULT_OG_IMAGE,
    canonical: `${SITE_URL}/listing/${attorney.slug}`,
  };
}

/** City landing page meta tags */
export function generateCityMeta(city: City, count: number): PageMeta {
  const displayCount = count > 0 ? count : city.attorney_count;
  const countLabel = displayCount > 0 ? `${displayCount}+` : "";
  const title =
    city.meta_title?.trim() ||
    `Best Attorneys in ${city.name}, Texas${countLabel ? ` (${countLabel})` : ""} | ${SITE_NAME}`;
  const description = truncateDescription(
    city.meta_description ??
      city.description ??
      `Find top-rated attorneys and law firms in ${city.name}, Texas. Browse ${displayCount || "local"} lawyers by practice area, compare ratings, and read reviews.`,
  );

  return {
    title,
    description,
    keywords: [
      `${city.name} attorneys`,
      `${city.name} lawyers`,
      `law firms ${city.name} TX`,
      `best attorney ${city.name}`,
      `${city.name} Texas lawyer directory`,
    ],
    ogImage: DEFAULT_OG_IMAGE,
    canonical: `${SITE_URL}/city/${city.slug}`,
  };
}

/** Practice area / category page meta tags */
export function generateCategoryMeta(category: Category, count: number): PageMeta {
  const displayCount = count > 0 ? count : category.attorney_count;
  const title =
    category.meta_title?.trim() ||
    `Texas ${category.name} Lawyers | Find ${category.name} Attorneys Near You`;
  const description = truncateDescription(
    category.meta_description ??
      category.description ??
      `Find ${displayCount || ""} ${category.name} attorneys across Texas. Compare ratings, read reviews, and contact ${category.name.toLowerCase()} lawyers near you.`.replace(
        "  ",
        " ",
      ),
  );

  return {
    title,
    description,
    keywords: [
      `Texas ${category.name} attorneys`,
      `${category.name} lawyers Texas`,
      `find ${category.name} attorney`,
      `${category.name} law firm Texas`,
    ],
    ogImage: DEFAULT_OG_IMAGE,
    canonical: `${SITE_URL}/category/${category.slug}`,
  };
}

/** Attorneys index page meta */
export function generateAttorneysIndexMeta(): PageMeta {
  return {
    title: `Find Attorneys in Texas | ${SITE_NAME}`,
    description:
      "Browse and filter Texas attorneys by city, practice area, and rating. Compare lawyers and law firms statewide.",
    keywords: [
      "find attorneys Texas",
      "Texas lawyers directory",
      "law firms Texas",
      "attorney search Texas",
    ],
    ogImage: DEFAULT_OG_IMAGE,
    canonical: `${SITE_URL}/attorneys`,
  };
}

/** Static content pages (about, contact, etc.) */
export function generateStaticPageMeta(
  title: string,
  description: string,
  path: string,
  keywords: string[] = [],
): PageMeta {
  return {
    title: `${title} | ${SITE_NAME}`,
    description: truncateDescription(description),
    keywords,
    ogImage: DEFAULT_OG_IMAGE,
    canonical: `${SITE_URL}${path}`,
  };
}

/** Strip HTML and truncate for meta descriptions */
export function truncateDescription(text: string, max = 160): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= max) return cleaned;
  return `${cleaned.slice(0, max - 3)}...`;
}

/** Default robots.txt when not configured in admin */
export function getDefaultRobotsTxt(): string {
  return `User-agent: *
Allow: /
Disallow: /admin/

Sitemap: ${SITE_URL}/sitemap.xml
`;
}

/** Default homepage FAQ content */
export function getHomeFaqs() {
  return [
    {
      question: "How do I find the right attorney in Texas?",
      answer:
        "Start by identifying your legal issue — whether it's family law, criminal defense, personal injury, or another area. Use our search bar to filter attorneys by city and practice area. Read reviews, compare ratings, and check their working hours before reaching out directly.",
    },
    {
      question: "Is Texas Attorney Finder free to use?",
      answer:
        "Yes, completely free. You can search, browse, compare, and contact any attorney listed in our directory without paying anything or creating an account. We never charge users for access.",
    },
    {
      question: "How do I know if an attorney is licensed in Texas?",
      answer:
        "All attorneys in our directory are listed as practicing in Texas. We recommend verifying a lawyer's license status through the State Bar of Texas website (texasbar.com) before hiring.",
    },
    {
      question: "What is the difference between a lawyer and an attorney in Texas?",
      answer:
        'In Texas, both terms refer to licensed legal professionals. "Attorney" typically refers to someone actively representing clients in legal matters, while "lawyer" is a broader term for anyone trained in law. For practical purposes, they are the same.',
    },
    {
      question: "Can I find free or low-cost attorneys in Texas?",
      answer:
        "Yes. Search for \"legal aid\" or \"pro bono\" in your city. Many Texas attorneys offer free initial consultations. You can also contact the State Bar of Texas Lawyer Referral Service at 1-800-252-9690 for assistance.",
    },
    {
      question: "How do attorney reviews work on this site?",
      answer:
        "Reviews are sourced from verified third-party platforms and reflect real client experiences. We display ratings and review counts to help you make an informed decision. We do not allow attorneys to remove or alter reviews.",
    },
    {
      question: "What practice areas can I find attorneys for in Texas?",
      answer:
        "Our directory covers 25+ practice areas including personal injury, family law, criminal defense, immigration, real estate, bankruptcy, employment law, estate planning, DWI defense, medical malpractice, workers compensation, business law, and many more.",
    },
    {
      question: "How do I contact an attorney found on this site?",
      answer:
        "Each attorney profile includes a phone number, website link, and address. Simply click their profile, and use the contact information provided to call or visit directly. There is no messaging system — you contact them directly.",
    },
  ];
}

export function getCityFaqs(
  city: { name: string; attorney_count?: number },
  totalListings: number,
  topCategories: string[] = [],
) {
  const cityName = city.name;
  const count = totalListings || city.attorney_count || 0;
  const countLabel = count > 0 ? count.toLocaleString() : "many";
  const categoryHint =
    topCategories.length > 0
      ? topCategories.slice(0, 4).join(", ")
      : "personal injury, family law, criminal defense, and business law";

  return [
    {
      question: `How many attorneys are listed in ${cityName}, Texas?`,
      answer: `Texas Attorney Finder currently lists ${countLabel} attorney${count === 1 ? "" : "s"} in ${cityName}, Texas. Browse profiles on this page to compare ratings, reviews, practice areas, and contact details before scheduling a consultation.`,
    },
    {
      question: `What practice areas are available in ${cityName}?`,
      answer: `${cityName} attorneys on this directory cover ${categoryHint}, and other legal specialties. Use the practice area filters above to narrow results to the type of lawyer you need for your case.`,
    },
    {
      question: `How do I contact an attorney in ${cityName}?`,
      answer: `Open any ${cityName} attorney profile to find their phone number, website, office address, and business hours. Most listings include click-to-call links and maps so you can reach a lawyer quickly from your phone or desktop.`,
    },
    {
      question: `How do I choose the best attorney in ${cityName}?`,
      answer: `Compare star ratings, client reviews, and practice areas across ${cityName} listings. Verify Texas State Bar credentials, then schedule consultations with attorneys who have handled cases similar to yours before making a hiring decision.`,
    },
    {
      question: `Are ${cityName} attorney listings free to browse?`,
      answer: `Yes. Texas Attorney Finder is free for people searching for lawyers in ${cityName}. You can browse all ${countLabel} listings, read reviews, and contact attorneys directly without creating an account or paying a directory fee.`,
    },
    {
      question: `Do ${cityName} attorneys offer free consultations?`,
      answer: `Many ${cityName} law firms offer free initial consultations, especially for personal injury and family law matters. Contact individual attorneys through their profile to ask about consultation fees, billing options, and whether they take cases on contingency.`,
    },
  ];
}

export function getCategoryFaqs(
  category: { name: string; attorney_count?: number },
  totalListings: number,
  topCities: { city: string; count: number }[] = [],
) {
  const categoryName = category.name;
  const count = totalListings || category.attorney_count || 0;
  const countLabel = count > 0 ? count.toLocaleString() : "many";
  const cityHint =
    topCities.length > 0
      ? topCities
          .slice(0, 4)
          .map((c) => `${c.city} (${c.count})`)
          .join(", ")
      : "Houston, Dallas, Austin, and San Antonio";

  return [
    {
      question: `What does a ${categoryName} attorney do in Texas?`,
      answer: `${categoryName} attorneys in Texas advise and represent clients on legal matters within this specialty, from initial consultations through negotiations, filings, and court appearances. Browse ${countLabel} listed ${categoryName.toLowerCase()} lawyers to find experienced counsel near you.`,
    },
    {
      question: `How many ${categoryName} attorneys are listed in Texas?`,
      answer: `This directory lists ${countLabel} ${categoryName.toLowerCase()} attorney${count === 1 ? "" : "s"} across Texas. Filter by city to find lawyers near you, or open individual profiles to compare ratings, reviews, and contact information.`,
    },
    {
      question: `Which Texas cities have the most ${categoryName} attorneys?`,
      answer: `Top cities for ${categoryName.toLowerCase()} attorneys on this site include ${cityHint}. Select a city filter above to view local listings, ratings, and office details for lawyers practicing in your area.`,
    },
    {
      question: `How much does a ${categoryName} lawyer cost in Texas?`,
      answer: `${categoryName} legal fees in Texas depend on case complexity, attorney experience, and billing structure such as hourly rates, flat fees, or contingency arrangements. Contact individual attorneys for quotes tailored to your specific situation and expected timeline.`,
    },
    {
      question: `How do I choose the best ${categoryName} attorney?`,
      answer: `Compare ratings and client reviews, confirm State Bar of Texas licensing, and schedule consultations with ${categoryName.toLowerCase()} attorneys who have handled cases like yours. Ask about fees, communication style, and expected outcomes before signing a retainer agreement.`,
    },
    {
      question: `When should I hire a ${categoryName} attorney in Texas?`,
      answer: `Consider hiring a ${categoryName.toLowerCase()} attorney as soon as your issue involves deadlines, significant financial exposure, or formal legal action. Early counsel from a qualified Texas lawyer can protect your rights and improve outcomes in ${categoryName.toLowerCase()} matters.`,
    },
  ];
}

export function getCityIntro(city: {
  name: string;
  description: string | null;
  attorney_count: number;
}): string {
  if (city.description?.trim()) {
    return city.description;
  }

  return `${city.name}, Texas is home to a diverse legal community serving residents and businesses across the region. Whether you need help with a personal injury claim, family matter, criminal defense, or business transaction, finding the right attorney in ${city.name} is essential. Our directory lists ${city.attorney_count > 0 ? `${city.attorney_count} ` : ""}attorneys and law firms in ${city.name} with ratings, reviews, and contact details to help you make an informed decision.`;
}

export function getCategoryIntro(category: {
  name: string;
  description: string | null;
}): string {
  if (category.description?.trim()) {
    return category.description;
  }

  return `Looking for experienced ${category.name} attorneys in Texas? Our directory connects you with qualified lawyers across the state who specialize in ${category.name.toLowerCase()} matters. Compare ratings, read client reviews, and contact attorneys directly to discuss your case.`;
}
