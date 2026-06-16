"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  Landmark,
  Lock,
  MapPin,
  Search,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import type { Category, City } from "@/types";

interface HomeHeroSectionProps {
  cities: City[];
  categories: Category[];
}

const POPULAR_SEARCHES = [
  { label: "Personal Injury", terms: ["personal injury"] },
  { label: "Family Law", terms: ["family law"] },
  { label: "Criminal Defense", terms: ["criminal defense"] },
  { label: "Immigration", terms: ["immigration"] },
  { label: "DWI Attorney", terms: ["dwi", "dwi attorney", "dwi defense"] },
  { label: "Divorce Lawyer", terms: ["divorce", "family law"] },
] as const;

const TRUST_BADGES = [
  { icon: BadgeCheck, label: "Verified Listings" },
  { icon: Star, label: "Real Reviews" },
  { icon: Lock, label: "Free to Search" },
  { icon: MapPin, label: "Location Based" },
] as const;

function findCategoryHref(
  terms: readonly string[],
  categories: Category[],
): string {
  for (const term of terms) {
    const normalized = term.toLowerCase();
    const match = categories.find(
      (category) =>
        category.slug.includes(normalized.replace(/\s+/g, "-")) ||
        category.name.toLowerCase().includes(normalized),
    );
    if (match) return `/category/${match.slug}`;
  }

  const fallback = terms[0].replace(/\s+/g, "-");
  return `/attorneys?category=${fallback}`;
}

function matchCitySlug(input: string, cities: City[]): string | undefined {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return undefined;

  const exact = cities.find(
    (city) =>
      city.slug === normalized ||
      city.name.toLowerCase() === normalized ||
      city.slug === normalized.replace(/\s+/g, "-"),
  );
  if (exact) return exact.slug;

  return cities.find((city) =>
    city.name.toLowerCase().includes(normalized),
  )?.slug;
}

function matchCategorySlug(
  input: string,
  categories: Category[],
): string | undefined {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return undefined;

  const exact = categories.find(
    (category) =>
      category.slug === normalized ||
      category.name.toLowerCase() === normalized ||
      category.slug === normalized.replace(/\s+/g, "-"),
  );
  if (exact) return exact.slug;

  return categories.find(
    (category) =>
      category.name.toLowerCase().includes(normalized) ||
      category.slug.includes(normalized.replace(/\s+/g, "-")),
  )?.slug;
}

/** Homepage hero with search, popular links, and trust badges */
export function HomeHeroSection({ cities, categories }: HomeHeroSectionProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const params = new URLSearchParams();
    const categorySlug = matchCategorySlug(query, categories);
    const citySlug = matchCitySlug(location, cities);

    if (categorySlug) params.set("category", categorySlug);
    else if (query.trim()) params.set("category", query.trim().toLowerCase().replace(/\s+/g, "-"));

    if (citySlug) params.set("city", citySlug);

    const qs = params.toString();
    router.push(qs ? `/attorneys?${qs}` : "/attorneys");
  }

  return (
    <section className="relative overflow-hidden bg-navy px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--color-gold)_0%,_transparent_50%)] opacity-10" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--color-gold)_0%,_transparent_45%)] opacity-5" />

      <div className="relative mx-auto max-w-5xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-white/10 px-4 py-1.5 text-sm font-medium text-gold">
          <Landmark className="size-4 shrink-0" aria-hidden="true" />
          Texas&apos;s #1 Attorney Directory
        </p>

        <h1 className="mt-6 font-heading text-4xl font-bold leading-tight text-white md:text-5xl lg:text-6xl">
          Find Trusted Attorneys
          <br />
          Across Texas
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base text-white/75 md:text-lg">
          Search from 10,000+ verified lawyers, law firms, and legal professionals
          across every city in Texas. Free to search, no registration required.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 max-w-4xl rounded-2xl border border-white/15 bg-white/10 p-3 shadow-xl backdrop-blur-sm sm:p-4"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Attorney name or practice area</span>
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="text"
                name="query"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Attorney name or practice area..."
                className="h-12 w-full rounded-lg border border-white/20 bg-white pr-3 pl-10 text-sm text-navy outline-none placeholder:text-muted-foreground focus:border-gold focus:ring-2 focus:ring-gold/20"
              />
            </label>

            <label className="relative flex-1">
              <span className="sr-only">City or ZIP code</span>
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                type="text"
                name="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or ZIP code..."
                className="h-12 w-full rounded-lg border border-white/20 bg-white pr-3 pl-10 text-sm text-navy outline-none placeholder:text-muted-foreground focus:border-gold focus:ring-2 focus:ring-gold/20"
              />
            </label>

            <button
              type="submit"
              className={cn(
                buttonVariants({ size: "lg" }),
                "h-12 gap-2 px-6 text-base",
                "bg-gold text-navy hover:bg-gold-light",
              )}
            >
              Search Attorneys
              <ArrowRight className="size-4" />
            </button>
          </div>
        </form>

        <p className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-white/70">
          <span className="text-white/50">Popular:</span>
          {POPULAR_SEARCHES.map((item, index) => (
            <span key={item.label} className="inline-flex items-center gap-2">
              {index > 0 && (
                <span className="text-white/30" aria-hidden="true">
                  •
                </span>
              )}
              <Link
                href={findCategoryHref(item.terms, categories)}
                className="font-medium text-white/85 transition-colors hover:text-gold"
              >
                {item.label}
              </Link>
            </span>
          ))}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-white/10 pt-8">
          {TRUST_BADGES.map((badge) => {
            const Icon = badge.icon;
            return (
              <span
                key={badge.label}
                className="inline-flex items-center gap-2 text-sm font-medium text-white/85"
              >
                <Icon className="size-4 text-gold" aria-hidden="true" />
                {badge.label}
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
