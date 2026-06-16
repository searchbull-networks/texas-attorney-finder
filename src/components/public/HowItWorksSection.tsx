import { GitCompareArrows, Phone, Search } from "lucide-react";
import { SectionIntro } from "@/components/public/SectionIntro";

const STEPS = [
  {
    icon: Search,
    title: "Search by Location or Practice Area",
    content:
      "Enter your city, ZIP code, or the type of legal help you need. Filter by practice area, rating, or distance from you.",
  },
  {
    icon: GitCompareArrows,
    title: "Compare Attorneys & Read Reviews",
    content:
      "View detailed profiles, verified client reviews, ratings, office hours, and contact information all in one place.",
  },
  {
    icon: Phone,
    title: "Contact Directly for Free",
    content:
      "Call, email, or visit the attorney's website directly. No middlemen, no fees, no registration required.",
  },
] as const;

/** Three-step process section for the homepage */
export function HowItWorksSection() {
  return (
    <section className="bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionIntro
          label="Simple Process"
          heading="Find Your Attorney in 3 Easy Steps"
          subheading="No sign-up needed. Search, compare, and contact attorneys for free."
          align="center"
        />

        <ol className="mt-12 grid gap-8 md:grid-cols-3 md:gap-6 lg:gap-10">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.title} className="relative text-center">
                {index < STEPS.length - 1 && (
                  <span
                    className="absolute top-10 hidden h-px w-full bg-gold/30 md:block md:left-[calc(50%+2.5rem)] md:w-[calc(100%-5rem)]"
                    aria-hidden="true"
                  />
                )}
                <div className="relative mx-auto flex size-20 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-border/60">
                  <span className="absolute -top-2 -right-2 flex size-7 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <Icon className="size-8 text-gold" aria-hidden="true" />
                </div>
                <h3 className="mt-5 font-heading text-lg font-semibold text-navy">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.content}
                </p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
