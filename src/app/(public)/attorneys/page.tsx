import Link from "next/link";
import { AttorneyCard } from "@/components/public/AttorneyCard";
import { Pagination } from "@/components/public/Pagination";
import { AdBanner } from "@/components/public/AdBanner";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import {
  getAttorneys,
  getAllCities,
  getCategories,
  getSiteSettingsMap,
} from "@/lib/supabase/queries";
import { pageMetaToMetadata, generateAttorneysIndexMeta } from "@/lib/seo";

export const metadata = pageMetaToMetadata(generateAttorneysIndexMeta());

interface PageProps {
  searchParams: Promise<{
    city?: string;
    category?: string;
    rating?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function AttorneysPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = Number(params.page ?? 1);
  const minRating = Number(params.rating ?? 0);
  const sort = (params.sort ?? "rating") as "rating" | "reviews" | "name" | "newest";

  const [result, cities, categories, settings] = await Promise.all([
    getAttorneys({
      citySlug: params.city,
      categorySlug: params.category,
      minRating,
      sort,
      page,
      perPage: 12,
    }),
    getAllCities(),
    getCategories(),
    getSiteSettingsMap(),
  ]);

  const filterParams = {
    city: params.city,
    category: params.category,
    rating: params.rating,
    sort: params.sort,
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: "Find Attorneys" }]} />

      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-navy md:text-4xl">
          Find Attorneys in Texas
        </h1>
        <p className="mt-2 text-muted-foreground">
          {result.total.toLocaleString()} attorney{result.total !== 1 ? "s" : ""}{" "}
          found
          {params.city && " in selected city"}
          {params.category && " in selected practice area"}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Filter sidebar */}
        <aside className="lg:col-span-1">
          <form
            method="GET"
            action="/attorneys"
            className="sticky top-24 space-y-4 rounded-xl border bg-white p-5 shadow-sm"
          >
            <h2 className="font-heading font-semibold text-navy">Filters</h2>

            <div>
              <label htmlFor="city" className="mb-1 block text-sm font-medium">
                City
              </label>
              <select
                id="city"
                name="city"
                defaultValue={params.city ?? ""}
                className="h-10 w-full rounded-lg border px-3 text-sm"
              >
                <option value="">All Cities</option>
                {cities.map((city) => (
                  <option key={city.slug} value={city.slug}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="category" className="mb-1 block text-sm font-medium">
                Practice Area
              </label>
              <select
                id="category"
                name="category"
                defaultValue={params.category ?? ""}
                className="h-10 w-full rounded-lg border px-3 text-sm"
              >
                <option value="">All Practice Areas</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rating" className="mb-1 block text-sm font-medium">
                Minimum Rating
              </label>
              <select
                id="rating"
                name="rating"
                defaultValue={params.rating ?? ""}
                className="h-10 w-full rounded-lg border px-3 text-sm"
              >
                <option value="">Any Rating</option>
                <option value="3">3+ Stars</option>
                <option value="4">4+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
              </select>
            </div>

            <div>
              <label htmlFor="sort" className="mb-1 block text-sm font-medium">
                Sort By
              </label>
              <select
                id="sort"
                name="sort"
                defaultValue={params.sort ?? "rating"}
                className="h-10 w-full rounded-lg border px-3 text-sm"
              >
                <option value="rating">Highest Rated</option>
                <option value="reviews">Most Reviews</option>
                <option value="name">Name (A–Z)</option>
                <option value="newest">Newest</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-navy py-2.5 text-sm font-medium text-white hover:bg-navy-light"
            >
              Apply Filters
            </button>

            {(params.city || params.category || params.rating) && (
              <Link
                href="/attorneys"
                className="block text-center text-sm text-muted-foreground hover:text-navy"
              >
                Clear all filters
              </Link>
            )}
          </form>

          <div className="mt-6">
            <AdBanner settings={settings} position="sidebar" />
          </div>
        </aside>

        {/* Results grid */}
        <div className="lg:col-span-3">
          {result.attorneys.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {result.attorneys.map((attorney) => (
                  <AttorneyCard key={attorney.id} attorney={attorney} />
                ))}
              </div>
              <div className="mt-10">
                <Pagination
                  currentPage={result.page}
                  totalPages={result.totalPages}
                  basePath="/attorneys"
                  searchParams={filterParams}
                />
              </div>
            </>
          ) : (
            <div className="rounded-xl border bg-white p-12 text-center">
              <p className="font-heading text-lg font-semibold text-navy">
                No attorneys found
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try adjusting your filters or{" "}
                <Link href="/attorneys" className="text-navy underline">
                  browse all listings
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
