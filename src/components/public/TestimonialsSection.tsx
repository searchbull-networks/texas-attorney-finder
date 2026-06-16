import { Quote } from "lucide-react";
import { SectionIntro } from "@/components/public/SectionIntro";
import { StarRating } from "@/components/public/StarRating";

const TESTIMONIALS = [
  {
    quote:
      "I found an amazing family law attorney in Houston within minutes. The reviews were accurate and she was exactly what I needed during my divorce. This site saved me so much time.",
    name: "Maria G.",
    location: "Houston, TX",
  },
  {
    quote:
      "As someone who had never needed a lawyer before, I was overwhelmed. Texas Attorney Finder made it easy to compare options and find a criminal defense attorney I could actually afford.",
    name: "James T.",
    location: "Austin, TX",
  },
  {
    quote:
      "Found a great immigration lawyer in San Antonio. The profile had everything — phone, hours, reviews. Called and got an appointment the same day.",
    name: "Rosa M.",
    location: "San Antonio, TX",
  },
] as const;

/** Client testimonials for the homepage */
export function TestimonialsSection() {
  return (
    <section className="bg-surface py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionIntro
          label="What Texans Say"
          heading="Helping Texans Find Legal Help Every Day"
          align="center"
        />

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <blockquote
              key={testimonial.name}
              className="relative flex flex-col rounded-xl border bg-white p-6 shadow-sm"
            >
              <Quote
                className="size-8 text-gold/40"
                aria-hidden="true"
              />
              <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                &ldquo;{testimonial.quote}&rdquo;
              </p>
              <footer className="mt-6 border-t border-border/60 pt-4">
                <StarRating rating={5} showCount={false} size="sm" />
                <cite className="mt-2 block not-italic">
                  <span className="font-medium text-navy">{testimonial.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {" "}
                    — {testimonial.location}
                  </span>
                </cite>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
