import { Breadcrumb } from "@/components/public/Breadcrumb";
import { pageMetaToMetadata, generateStaticPageMeta } from "@/lib/seo";

export const metadata = pageMetaToMetadata(
  generateStaticPageMeta(
    "Disclaimer",
    "Legal disclaimer for Texas Attorney Finder — important information about our directory and attorney listings.",
    "/disclaimer",
  ),
);

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Disclaimer" }]} />

      <h1 className="font-heading text-3xl font-bold text-navy md:text-4xl">
        Disclaimer
      </h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section className="rounded-xl border border-gold/30 bg-gold/5 p-6">
          <p className="font-medium text-navy">
            Texas Attorney Finder is an informational directory only. We are not
            a law firm, do not provide legal advice, and are not a lawyer
            referral service.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            No Attorney-Client Relationship
          </h2>
          <p className="mt-2">
            Use of this website does not create an attorney-client relationship
            between you and Texas Attorney Finder or any attorney listed in our
            directory. Contact attorneys directly to establish a professional
            relationship.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            Listing Accuracy
          </h2>
          <p className="mt-2">
            While we strive to keep attorney listings accurate and up to date,
            information may change without notice. Ratings and reviews are
            aggregated from third-party sources and may not reflect current
            client experiences. Verify all information independently before
            making decisions.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            No Endorsement
          </h2>
          <p className="mt-2">
            Inclusion in our directory does not constitute an endorsement,
            recommendation, or guarantee of any attorney&apos;s qualifications,
            competence, or results. Featured listings are paid or editorial
            placements and do not imply superiority over non-featured listings.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            Verify Credentials
          </h2>
          <p className="mt-2">
            Always verify an attorney&apos;s license status, disciplinary history,
            and credentials with the{" "}
            <a
              href="https://www.texasbar.com/AM/Template.cfm?Section=Find_A_Lawyer"
              target="_blank"
              rel="noopener noreferrer"
              className="text-navy underline hover:text-gold"
            >
              State Bar of Texas
            </a>{" "}
            before hiring legal representation.
          </p>
        </section>

        <section>
          <h2 className="font-heading text-lg font-semibold text-navy">
            Limitation of Liability
          </h2>
          <p className="mt-2">
            Texas Attorney Finder and its operators shall not be liable for any
            damages arising from the use of this website or reliance on any
            listing information. Your use of this site is at your own risk.
          </p>
        </section>
      </div>
    </div>
  );
}
