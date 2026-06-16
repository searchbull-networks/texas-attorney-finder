import Link from "next/link";
import { MapPin, Users, Scale, ArrowRight, Star } from "lucide-react";
import { HomeHeroSection } from "@/components/public/HomeHeroSection";
import { TopRatedAttorneyCard } from "@/components/public/TopRatedAttorneyCard";
import { FaqSection } from "@/components/public/FaqSection";
import { HomeCtaBanner } from "@/components/public/HomeCtaBanner";
import { HowItWorksSection } from "@/components/public/HowItWorksSection";
import { TestimonialsSection } from "@/components/public/TestimonialsSection";
import { HomeTexasMapSection } from "@/components/public/HomeTexasMapSection";
import { WhyChooseUsSection } from "@/components/public/WhyChooseUsSection";
import { SchemaMarkup } from "@/components/public/SchemaMarkup";
import { getCategoryIcon, DEFAULT_PRACTICE_AREAS } from "@/lib/category-icons";
import { TOP_RATED_ATTORNEYS } from "@/data/top-rated-attorneys";
import {
  getSiteStats,
  getTopCities,
  getAllCities,
  getCategories,
} from "@/lib/supabase/queries";
import { pageMetaToMetadata, generateHomeMeta, getHomeFaqs } from "@/lib/seo";

export const metadata = pageMetaToMetadata(generateHomeMeta());

export default async function HomePage() {
  const [stats, cities, allCities, categories] = await Promise.all([
    getSiteStats(),
    getTopCities(12),
    getAllCities(),
    getCategories(),
  ]);

  const faqs = getHomeFaqs();

  const practiceAreas =
    categories.length > 0
      ? categories.map((cat) => ({
          name: cat.name,
          slug: cat.slug,
          icon: getCategoryIcon(cat.name, cat.slug),
          count: cat.attorney_count,
        }))
      : DEFAULT_PRACTICE_AREAS.map((area) => ({
          ...area,
          count: 0,
        }));

  return (
    <>
      <SchemaMarkup type="home" faqs={faqs} />

      <HomeHeroSection cities={allCities} categories={categories} />

      {/* Stats bar */}
      <section className="border-b bg-white py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { label: "Attorneys Listed", value: stats.totalAttorneys.toLocaleString(), icon: Users },
            { label: "Cities Covered", value: stats.totalCities.toLocaleString(), icon: MapPin },
            { label: "Practice Areas", value: stats.totalCategories.toLocaleString(), icon: Scale },
            {
              label: "Client Rating",
              value: "4.7",
              icon: Star,
            },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="text-center">
              <Icon className="mx-auto size-6 text-gold" />
              <p className="mt-2 font-heading text-2xl font-bold text-navy md:text-3xl">
                {value}
              </p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <HowItWorksSection />

      {/* Practice areas */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-heading text-2xl font-bold text-navy md:text-3xl">
              Browse by Practice Area
            </h2>
            <p className="mt-2 text-muted-foreground">
              Find specialized attorneys for your legal needs
            </p>
          </div>
          <Link
            href="/attorneys"
            className="hidden items-center gap-1 text-sm font-medium text-navy hover:text-gold sm:flex"
          >
            View all <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {practiceAreas.map((area) => {
            const Icon = area.icon;
            return (
              <Link
                key={area.slug}
                href={`/category/${area.slug}`}
                className="group flex items-center gap-4 rounded-xl border bg-white p-5 shadow-sm transition-all hover:border-gold hover:shadow-md"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-navy/5 text-navy group-hover:bg-gold/10 group-hover:text-gold">
                  <Icon className="size-6" />
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-navy">{area.name}</h3>
                  {"count" in area && area.count > 0 && (
                    <p className="text-sm text-muted-foreground">
                      {area.count} attorneys
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <WhyChooseUsSection />

      {/* Top rated attorneys — static 4×4 grid, local images */}
      <section className="bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-2xl font-bold text-navy md:text-3xl">
                Top Rated Attorneys
              </h2>
              <p className="mt-2 text-muted-foreground">
                Highest-rated lawyers across Texas
              </p>
            </div>
            <Link
              href="/attorneys?sort=rating"
              className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-gold"
            >
              View all attorneys <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TOP_RATED_ATTORNEYS.map((attorney) => (
              <TopRatedAttorneyCard key={attorney.slug} attorney={attorney} />
            ))}
          </div>
        </div>
      </section>

      {/* Browse by city */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-navy md:text-3xl">
              Browse by City
            </h2>
            <p className="mt-2 text-muted-foreground">
              Find attorneys in major Texas cities
            </p>
          </div>
          <Link
            href="/attorneys"
            className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-gold"
          >
            View Attorneys in All Cities <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {(cities.length > 0
            ? cities
            : [
                { slug: "houston", name: "Houston", attorney_count: 0 },
                { slug: "dallas", name: "Dallas", attorney_count: 0 },
                { slug: "austin", name: "Austin", attorney_count: 0 },
                { slug: "san-antonio", name: "San Antonio", attorney_count: 0 },
              ]
          ).map((city) => (
            <Link
              key={city.slug}
              href={`/city/${city.slug}`}
              className="group rounded-xl border bg-white p-5 shadow-sm transition-all hover:border-navy hover:shadow-md"
            >
              <MapPin className="size-5 text-gold" />
              <h3 className="mt-2 font-heading font-semibold text-navy group-hover:text-navy-light">
                {city.name}
              </h3>
              <p className="text-sm text-muted-foreground">
                {city.attorney_count > 0
                  ? `${city.attorney_count} attorneys`
                  : "View listings"}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <HomeTexasMapSection />

      <TestimonialsSection />

      {/* FAQ */}
      <section className="bg-surface">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <FaqSection faqs={faqs} />
        </div>
      </section>

      <HomeCtaBanner />
    </>
  );
}
