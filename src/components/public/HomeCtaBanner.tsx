import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionIntro } from "@/components/public/SectionIntro";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

/** Full-width CTA banner before the footer on the homepage */
export function HomeCtaBanner() {
  return (
    <section className="relative overflow-hidden bg-[#C9A84C] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(26,39,68,0.12)_0%,_transparent_55%)]"
        aria-hidden="true"
      />
      <div
        className="absolute top-0 right-0 h-40 w-40 rounded-full bg-white/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <SectionIntro
          heading="Need Legal Help in Texas?"
          subheading="Search our directory of 10,000+ verified Texas attorneys. Find the right lawyer for your situation — free, fast, no registration."
          align="center"
        />

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link
            href="/attorneys"
            className={cn(
              buttonVariants({ size: "lg" }),
              "h-11 w-full gap-2 px-6 text-base shadow-md sm:w-auto",
              "bg-navy text-white hover:bg-navy-light",
            )}
          >
            Find an Attorney Now
            <ArrowRight className="size-4" />
          </Link>
          <Link
            href="/attorneys?tab=cities"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "h-11 w-full gap-2 px-6 text-base sm:w-auto",
              "border-navy/25 bg-white text-navy hover:bg-white/90 hover:text-navy",
            )}
          >
            Browse by City
          </Link>
        </div>

        <p className="mt-6 text-sm text-navy/70">
          Free to use &nbsp;•&nbsp; No account needed &nbsp;•&nbsp; Real verified
          listings
        </p>
      </div>
    </section>
  );
}
