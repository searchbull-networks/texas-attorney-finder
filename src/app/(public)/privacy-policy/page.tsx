import { Breadcrumb } from "@/components/public/Breadcrumb";
import { pageMetaToMetadata, generateStaticPageMeta } from "@/lib/seo";

export const metadata = pageMetaToMetadata(
  generateStaticPageMeta(
    "Privacy Policy",
    "Privacy Policy for Texas Attorney Finder — how we collect, use, and protect your information.",
    "/privacy-policy",
  ),
);

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Privacy Policy" }]} />

      <h1 className="font-heading text-3xl font-bold text-navy md:text-4xl">
        Privacy Policy
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Last updated: {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            1. Information We Collect
          </h2>
          <p className="mt-2">
            Texas Attorney Finder collects information you provide directly (such
            as contact form submissions) and automatically through cookies and
            analytics tools (such as Google Analytics) when you visit our website.
            Attorney listing data is sourced from publicly available business
            directories and review platforms.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            2. How We Use Information
          </h2>
          <p className="mt-2">
            We use collected information to operate and improve our directory,
            respond to inquiries, analyze site traffic, and display relevant
            advertisements. We do not sell personal information to third parties.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            3. Cookies & Analytics
          </h2>
          <p className="mt-2">
            We use cookies and similar technologies to understand how visitors
            use our site. You can control cookies through your browser settings.
            We may use Google Analytics and Google AdSense, which have their own
            privacy policies.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            4. Third-Party Links
          </h2>
          <p className="mt-2">
            Our directory links to external attorney websites and services. We
            are not responsible for the privacy practices of those third-party
            sites. Please review their policies before providing personal
            information.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            5. Your Rights
          </h2>
          <p className="mt-2">
            Depending on your location, you may have rights to access, correct, or
            delete personal data we hold about you. Contact us at{" "}
            <a href="mailto:info@texasattorneyfinder.com" className="text-navy underline">
              info@texasattorneyfinder.com
            </a>{" "}
            to exercise these rights.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            6. Contact
          </h2>
          <p className="mt-2">
            Questions about this Privacy Policy? Email us at{" "}
            <a href="mailto:info@texasattorneyfinder.com" className="text-navy underline">
              info@texasattorneyfinder.com
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
