import { Breadcrumb } from "@/components/public/Breadcrumb";
import { pageMetaToMetadata, generateStaticPageMeta } from "@/lib/seo";

export const metadata = pageMetaToMetadata(
  generateStaticPageMeta(
    "About Us",
    "Learn about Texas Attorney Finder — our mission to help Texans find qualified attorneys and law firms across the state.",
    "/about",
    ["about Texas Attorney Finder", "attorney directory Texas"],
  ),
);

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "About" }]} />

      <h1 className="font-heading text-3xl font-bold text-navy md:text-4xl">
        About Texas Attorney Finder
      </h1>

      <div className="prose prose-navy mt-8 max-w-none space-y-6 text-muted-foreground">
        <p className="text-lg leading-relaxed">
          Texas Attorney Finder is a comprehensive directory designed to help
          residents and businesses across the Lone Star State connect with
          qualified attorneys and law firms. Whether you need a personal injury
          lawyer in Houston, a family law attorney in Dallas, or business counsel
          in Austin, our platform makes it easy to compare options.
        </p>

        <h2 className="font-heading text-xl font-semibold text-navy">
          Our Mission
        </h2>
        <p className="leading-relaxed">
          We believe everyone deserves access to clear, trustworthy information
          when choosing legal representation. Our directory aggregates publicly
          available business data, ratings, and reviews to help you make informed
          decisions — free of charge.
        </p>

        <h2 className="font-heading text-xl font-semibold text-navy">
          What We Offer
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Searchable directory of attorneys across Texas cities</li>
          <li>Filter by practice area, city, and client ratings</li>
          <li>Detailed attorney profiles with contact information and reviews</li>
          <li>Regularly updated listings imported from verified data sources</li>
        </ul>

        <h2 className="font-heading text-xl font-semibold text-navy">
          Important Notice
        </h2>
        <p className="leading-relaxed">
          Texas Attorney Finder is an informational directory, not a law firm
          and not a referral service. We do not provide legal advice. Always
          verify an attorney&apos;s credentials with the{" "}
          <a
            href="https://www.texasbar.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-navy underline hover:text-gold"
          >
            State Bar of Texas
          </a>{" "}
          before hiring.
        </p>
      </div>
    </div>
  );
}
