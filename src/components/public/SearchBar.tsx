"use client";

import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Category, City } from "@/types";

interface SearchBarProps {
  cities?: City[];
  categories?: Category[];
  defaultCity?: string;
  defaultCategory?: string;
  variant?: "default" | "hero";
  className?: string;
}

/** City + practice area search — used in header and homepage hero */
export function SearchBar({
  cities = [],
  categories = [],
  defaultCity = "",
  defaultCategory = "",
  variant = "default",
  className = "",
}: SearchBarProps) {
  const router = useRouter();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const city = String(formData.get("city") ?? "");
    const category = String(formData.get("category") ?? "");

    const params = new URLSearchParams();
    if (city) params.set("city", city);
    if (category) params.set("category", category);

    const query = params.toString();
    router.push(query ? `/attorneys?${query}` : "/attorneys");
  }

  const isHero = variant === "hero";

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col gap-3 sm:flex-row sm:items-center ${className}`}
    >
      <select
        name="city"
        defaultValue={defaultCity}
        aria-label="Select city"
        className={`h-11 flex-1 rounded-lg border bg-white px-3 text-sm text-navy outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 ${
          isHero ? "border-white/30 shadow-sm" : "border-border"
        }`}
      >
        <option value="">All Texas Cities</option>
        {cities.map((city) => (
          <option key={city.slug} value={city.slug}>
            {city.name}
          </option>
        ))}
      </select>

      <select
        name="category"
        defaultValue={defaultCategory}
        aria-label="Select practice area"
        className={`h-11 flex-1 rounded-lg border bg-white px-3 text-sm text-navy outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 ${
          isHero ? "border-white/30 shadow-sm" : "border-border"
        }`}
      >
        <option value="">All Practice Areas</option>
        {categories.map((category) => (
          <option key={category.slug} value={category.slug}>
            {category.name}
          </option>
        ))}
      </select>

      <Button
        type="submit"
        className={`h-11 gap-2 px-6 ${
          isHero
            ? "bg-gold text-navy hover:bg-gold-light"
            : "bg-navy text-white hover:bg-navy-light"
        }`}
      >
        <Search className="size-4" />
        Search
      </Button>
    </form>
  );
}
