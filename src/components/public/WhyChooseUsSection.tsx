import {
  BadgeCheck,
  Gift,
  MapPin,
  MessageSquareQuote,
  Search,
  Smartphone,
} from "lucide-react";
import { SectionIntro } from "@/components/public/SectionIntro";

const FEATURES = [
  {
    icon: BadgeCheck,
    title: "Verified & Up-to-Date Listings",
    content:
      "Every listing is sourced from verified business data and regularly updated to ensure accurate contact information, hours, and practice areas.",
  },
  {
    icon: MessageSquareQuote,
    title: "Real Client Reviews & Ratings",
    content:
      "Read authentic reviews from real clients. Compare ratings across multiple attorneys before making your decision.",
  },
  {
    icon: Search,
    title: "Advanced Search & Filters",
    content:
      "Filter by city, practice area, rating, and more. Find exactly the right attorney for your specific legal situation in seconds.",
  },
  {
    icon: MapPin,
    title: "Truly Local Results",
    content:
      "All attorneys are Texas-based and licensed to practice in the state. Find someone who knows your local courts, judges, and legal landscape.",
  },
  {
    icon: Gift,
    title: "100% Free to Use",
    content:
      "No registration. No subscription. No fees ever. Simply search, compare, and contact attorneys completely free of charge.",
  },
  {
    icon: Smartphone,
    title: "Works on Any Device",
    content:
      "Search on your phone, tablet, or computer. Our directory is fully optimized for all screen sizes so you can find help wherever you are.",
  },
] as const;

/** Why choose us feature grid for the homepage */
export function WhyChooseUsSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <SectionIntro
        label="Why Texas Attorney Finder"
        heading="The Smartest Way to Find Legal Help in Texas"
        subheading="We make finding a qualified Texas attorney simple, fast, and completely free."
        align="center"
      />

      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => {
          const Icon = feature.icon;
          return (
            <article
              key={feature.title}
              className="rounded-xl border bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex size-12 items-center justify-center rounded-lg bg-navy/5">
                <Icon className="size-6 text-gold" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-heading text-lg font-semibold text-navy">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {feature.content}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
