import { Breadcrumb } from "@/components/public/Breadcrumb";
import { ContactForm } from "@/components/public/ContactForm";
import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { pageMetaToMetadata, generateStaticPageMeta } from "@/lib/seo";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";

export const metadata = pageMetaToMetadata(
  generateStaticPageMeta(
    "Contact Us",
    "Contact Texas Attorney Finder for directory questions, listing updates, inaccurate information reports, and general inquiries.",
    "/contact",
  ),
);

export default async function ContactPage() {
  const settings = await getSiteSettingsMap();
  const contactEmail =
    settings.contact_email?.trim() || "support@texasattorneyfinder.com";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Contact" }]} />

      <section className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-gold">
          Contact Texas Attorney Finder
        </p>
        <h1 className="mt-2 font-heading text-3xl font-bold text-navy md:text-4xl">
          How can we help?
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Have a question about our attorney directory, need to update a
          listing, or want to report inaccurate information? Send us the details
          and our team will review your request.
        </p>
      </section>

      <section className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ContactForm contactEmail={contactEmail} />
        </div>

        <aside className="space-y-4">
          <div className="space-y-6 rounded-xl border bg-white p-6 shadow-sm">
            <div>
              <h2 className="font-heading text-xl font-bold text-navy">
                Contact Details
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Use the form for the fastest routing, or contact us directly.
              </p>
            </div>

            <div className="flex items-start gap-4">
              <Mail className="mt-0.5 size-5 text-gold" />
              <div>
                <p className="font-medium text-navy">Email</p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="text-sm text-muted-foreground hover:text-navy"
                >
                  {contactEmail}
                </a>
              </div>
            </div>

            {settings.contact_phone && (
              <div className="flex items-start gap-4">
                <Phone className="mt-0.5 size-5 text-gold" />
                <div>
                  <p className="font-medium text-navy">Phone</p>
                  <a
                    href={`tel:${settings.contact_phone}`}
                    className="text-sm text-muted-foreground hover:text-navy"
                  >
                    {settings.contact_phone}
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start gap-4">
              <MapPin className="mt-0.5 size-5 text-gold" />
              <div>
                <p className="font-medium text-navy">Service Area</p>
                <p className="text-sm text-muted-foreground">
                  Statewide, serving all of Texas
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Clock className="mt-0.5 size-5 text-gold" />
              <div>
                <p className="font-medium text-navy">Response Time</p>
                <p className="text-sm text-muted-foreground">
                  Most directory requests are reviewed within 2-3 business days.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-navy p-6 text-white">
            <h2 className="font-heading text-xl font-bold">
              Need a lawyer now?
            </h2>
            <p className="mt-2 text-sm text-white/75">
              Texas Attorney Finder does not provide legal advice. Search the
              directory to contact attorneys directly about your legal matter.
            </p>
            <a
              href="/attorneys"
              className="mt-4 inline-flex rounded-lg bg-gold px-4 py-2 text-sm font-medium text-navy hover:bg-gold-light"
            >
              Browse Attorneys
            </a>
          </div>
        </aside>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Listing Updates",
            text: "Request changes to attorney names, contact details, business hours, images, websites, or practice areas.",
          },
          {
            title: "Accuracy Reports",
            text: "Tell us when a listing appears outdated, duplicated, closed, or connected to the wrong city or category.",
          },
          {
            title: "Business Inquiries",
            text: "Contact us about directory feedback, partnership questions, advertising, or site-related requests.",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-xl border bg-white p-6 shadow-sm">
            <CheckCircle2 className="size-6 text-gold" />
            <h2 className="mt-4 font-heading text-lg font-semibold text-navy">
              {item.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {item.text}
            </p>
          </div>
        ))}
      </section>

      <section className="mt-8 rounded-xl bg-surface p-6">
        <div className="flex items-start gap-4">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-gold" />
          <div>
            <h2 className="font-heading text-lg font-semibold text-navy">
              Listing Updates & Removals
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Attorneys and law firms can request profile updates or removals by
              including the listing URL, business name, and the exact changes
              needed. For ownership or removal requests, please include enough
              information for us to verify the request.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 rounded-xl border border-gold/30 bg-gold/10 p-6">
        <h2 className="font-heading text-lg font-semibold text-navy">
          Important Notice
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Texas Attorney Finder is an informational attorney directory. We are
          not a law firm, do not provide legal advice, and cannot recommend a
          specific attorney for your case. If you need legal help, contact an
          attorney directly through their profile.
        </p>
      </section>
    </div>
  );
}
