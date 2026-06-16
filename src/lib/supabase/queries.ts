import "server-only";

import { createClient } from "@/lib/supabase/server";
import type {
  Attorney,
  Category,
  City,
  SiteSettingsMap,
} from "@/types";

const DEFAULT_SETTINGS: SiteSettingsMap = {
  site_name: "Texas Attorney Finder",
  site_description:
    "Find the best attorneys, lawyers and law firms in Texas",
  site_logo: "",
  site_favicon: "",
  ga_id: "",
  adsense_id: "",
  adsense_slot_header: "",
  adsense_slot_sidebar: "",
  adsense_slot_infeed: "",
  header_scripts: "",
  footer_scripts: "",
  contact_email: "info@texasattorneyfinder.com",
  contact_phone: "",
  openai_api_key: "",
  openai_model: "gpt-4o-mini",
};

/** Filters for listing attorney search results */
export interface AttorneyFilters {
  city?: string;
  citySlug?: string;
  category?: string;
  categorySlug?: string;
  minRating?: number;
  sort?: "rating" | "reviews" | "name" | "newest";
  page?: number;
  perPage?: number;
  featured?: boolean;
}

export interface PaginatedAttorneys {
  attorneys: Attorney[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface SiteStats {
  totalAttorneys: number;
  totalCities: number;
  totalCategories: number;
}

/** Load all site_settings rows as a key → value map */
export async function getSiteSettingsMap(): Promise<SiteSettingsMap> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("site_settings").select("key, value");

    if (error || !data) {
      return DEFAULT_SETTINGS;
    }

    const map: SiteSettingsMap = { ...DEFAULT_SETTINGS };
    for (const row of data) {
      if (row.key) {
        map[row.key] = row.value ?? "";
      }
    }
    return map;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Homepage / footer stats */
export async function getSiteStats(): Promise<SiteStats> {
  try {
    const supabase = await createClient();

    const [attorneys, cities, categories] = await Promise.all([
      supabase
        .from("attorneys")
        .select("*", { count: "exact", head: true })
        .eq("status", "published"),
      supabase.from("cities").select("*", { count: "exact", head: true }),
      supabase.from("categories").select("*", { count: "exact", head: true }),
    ]);

    return {
      totalAttorneys: attorneys.count ?? 0,
      totalCities: cities.count ?? 0,
      totalCategories: categories.count ?? 0,
    };
  } catch {
    return { totalAttorneys: 0, totalCities: 0, totalCategories: 0 };
  }
}

/** Top-rated published attorneys for homepage */
export async function getTopRatedAttorneys(limit = 16): Promise<Attorney[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("attorneys")
      .select("*")
      .eq("status", "published")
      .order("rating", { ascending: false })
      .order("reviews", { ascending: false })
      .limit(limit);

    return (data as Attorney[]) ?? [];
  } catch {
    return [];
  }
}

/** Featured attorneys for homepage */
export async function getFeaturedAttorneys(limit = 6): Promise<Attorney[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("attorneys")
      .select("*")
      .eq("status", "published")
      .eq("is_featured", true)
      .order("rating", { ascending: false })
      .limit(limit);

    return (data as Attorney[]) ?? [];
  } catch {
    return [];
  }
}

/** Top cities by attorney count */
export async function getTopCities(limit = 12): Promise<City[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("cities")
      .select("*")
      .order("attorney_count", { ascending: false })
      .limit(limit);

    return (data as City[]) ?? [];
  } catch {
    return [];
  }
}

/** All categories ordered by attorney count */
export async function getCategories(limit?: number): Promise<Category[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("categories")
      .select("*")
      .order("attorney_count", { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    const { data } = await query;
    return (data as Category[]) ?? [];
  } catch {
    return [];
  }
}

export async function getCityBySlug(slug: string): Promise<City | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("cities")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    return (data as City) ?? null;
  } catch {
    return null;
  }
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    return (data as Category) ?? null;
  } catch {
    return null;
  }
}

/** Resolve a category row from an attorney main_category label */
export async function getCategoryByMainCategory(
  mainCategory: string | null | undefined,
): Promise<Category | null> {
  const label = mainCategory?.trim();
  if (!label) return null;

  const { generateCategorySlug } = await import("@/lib/slug");
  const bySlug = await getCategoryBySlug(generateCategorySlug(label));
  if (bySlug) return bySlug;

  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("categories")
      .select("*")
      .ilike("name", label)
      .maybeSingle();

    if (data) return data as Category;

    const { data: fuzzy } = await supabase
      .from("categories")
      .select("*")
      .ilike("name", `%${label}%`)
      .limit(1)
      .maybeSingle();

    return (fuzzy as Category) ?? null;
  } catch {
    return null;
  }
}

export async function getAttorneyBySlug(slug: string): Promise<Attorney | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("attorneys")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    return (data as Attorney) ?? null;
  } catch {
    return null;
  }
}

/** Paginated attorney search with filters */
export async function getAttorneys(
  filters: AttorneyFilters = {},
): Promise<PaginatedAttorneys> {
  const page = filters.page ?? 1;
  const perPage = filters.perPage ?? 12;
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  try {
    const supabase = await createClient();

    let cityName = filters.city;
    if (filters.citySlug && !cityName) {
      const city = await getCityBySlug(filters.citySlug);
      cityName = city?.name ?? undefined;
    }

    let categoryName = filters.category;
    if (filters.categorySlug && !categoryName) {
      const category = await getCategoryBySlug(filters.categorySlug);
      categoryName = category?.name ?? undefined;
    }

    let query = supabase
      .from("attorneys")
      .select("*", { count: "exact" })
      .eq("status", "published");

    if (cityName) {
      query = query.ilike("city", cityName);
    }

    if (categoryName) {
      query = query.ilike("main_category", `%${categoryName}%`);
    }

    if (filters.minRating && filters.minRating > 0) {
      query = query.gte("rating", filters.minRating);
    }

    if (filters.featured) {
      query = query.eq("is_featured", true);
    }

    switch (filters.sort) {
      case "reviews":
        query = query.order("reviews", { ascending: false });
        break;
      case "name":
        query = query.order("name", { ascending: true });
        break;
      case "newest":
        query = query.order("published_at", { ascending: false });
        break;
      case "rating":
      default:
        query = query.order("rating", { ascending: false });
        break;
    }

    const { data, count, error } = await query.range(from, to);

    if (error) {
      return { attorneys: [], total: 0, page, perPage, totalPages: 0 };
    }

    const total = count ?? 0;

    return {
      attorneys: (data as Attorney[]) ?? [],
      total,
      page,
      perPage,
      totalPages: Math.ceil(total / perPage),
    };
  } catch {
    return { attorneys: [], total: 0, page, perPage, totalPages: 0 };
  }
}

/** Related attorneys in same city + category */
export async function getRelatedAttorneys(
  city: string | null,
  category: string | null,
  excludeSlug: string,
  limit = 3,
): Promise<Attorney[]> {
  try {
    const supabase = await createClient();
    let query = supabase
      .from("attorneys")
      .select("*")
      .eq("status", "published")
      .neq("slug", excludeSlug)
      .order("rating", { ascending: false })
      .limit(limit);

    if (city) {
      query = query.ilike("city", city);
    }
    if (category) {
      query = query.ilike("main_category", `%${category}%`);
    }

    const { data } = await query;
    return (data as Attorney[]) ?? [];
  } catch {
    return [];
  }
}

/** Attorneys in the same city (nearby location) */
export async function getNearbyAttorneys(
  city: string | null,
  excludeSlug: string,
  limit = 6,
): Promise<Attorney[]> {
  if (!city?.trim()) return [];

  try {
    const supabase = await createClient();
    const cityTerm = city.trim();

    const { data } = await supabase
      .from("attorneys")
      .select("*")
      .eq("status", "published")
      .neq("slug", excludeSlug)
      .ilike("city", `%${cityTerm}%`)
      .order("rating", { ascending: false })
      .limit(limit);

    return (data as Attorney[]) ?? [];
  } catch {
    return [];
  }
}

/** Attorneys with the same practice category */
export async function getAttorneysByCategory(
  category: string | null,
  excludeSlug: string,
  limit = 6,
  extraCategories: string[] = [],
): Promise<Attorney[]> {
  const terms = [
    ...(category?.trim() ? [category.trim()] : []),
    ...extraCategories.map((c) => c.trim()).filter(Boolean),
  ];

  const uniqueTerms = [...new Set(terms)];
  if (uniqueTerms.length === 0) return [];

  try {
    const supabase = await createClient();

    const orFilter = uniqueTerms
      .map((term) => `main_category.ilike.%${term}%`)
      .join(",");

    const { data } = await supabase
      .from("attorneys")
      .select("*")
      .eq("status", "published")
      .neq("slug", excludeSlug)
      .or(orFilter)
      .order("rating", { ascending: false })
      .limit(limit);

    return (data as Attorney[]) ?? [];
  } catch {
    return [];
  }
}

/** Cities that have attorneys in a given practice area */
export async function getCitiesForCategory(
  categoryName: string,
  limit = 20,
): Promise<{ city: string; count: number; slug: string }[]> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("attorneys")
      .select("city")
      .eq("status", "published")
      .ilike("main_category", `%${categoryName}%`);

    if (!data) return [];

    const counts = new Map<string, number>();
    for (const row of data) {
      if (row.city) {
        counts.set(row.city, (counts.get(row.city) ?? 0) + 1);
      }
    }

    const { generateCitySlug } = await import("@/lib/slug");

    return Array.from(counts.entries())
      .map(([city, count]) => ({
        city,
        count,
        slug: generateCitySlug(city),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  } catch {
    return [];
  }
}

/** All city names for filter dropdowns */
export async function getAllCities(): Promise<City[]> {
  return getTopCities(500);
}
