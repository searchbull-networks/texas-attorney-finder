import Link from "next/link";
import { notFound } from "next/navigation";
import { AttorneyCard } from "@/components/public/AttorneyCard";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { FaqSection } from "@/components/public/FaqSection";
import { Pagination } from "@/components/public/Pagination";
import { SchemaMarkup } from "@/components/public/SchemaMarkup";
import { AdBanner } from "@/components/public/AdBanner";
import {
  getCityBySlug,
  getAttorneys,
  getCategories,
  getSiteSettingsMap,
} from "@/lib/supabase/queries";
import {
  pageMetaToMetadata,
  generateCityMeta,
  getCityFaqs,
  getCityIntro,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ category?: string; page?: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const city = await getCityBySlug(slug);

  if (!city) {
    return { title: "City Not Found" };
  }

  const { total } = await getAttorneys({ citySlug: slug, perPage: 1 });
  return pageMetaToMetadata(generateCityMeta(city, total));
}

export default async function CityPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const page = Number(query.page ?? 1);

  const city = await getCityBySlug(slug);

  if (!city) {
    notFound();
  }

  const [result, categories, settings] = await Promise.all([
    getAttorneys({
      citySlug: slug,
      categorySlug: query.category,
      page,
      perPage: 12,
    }),
    getCategories(),
    getSiteSettingsMap(),
  ]);

  const faqs = getCityFaqs(
    city,
    result.total,
    categories.slice(0, 8).map((cat) => cat.name),
  );
  const intro = getCityIntro(city);

  const breadcrumbs = [
    { label: "Cities", href: "/attorneys" },
    { label: city.name },
  ];

  return (
    <>
      <SchemaMarkup type="city" city={city} attorneys={result.attorneys} />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumb items={breadcrumbs} />

        <div className="mb-8">
          <h1 className="font-heading text-3xl font-bold text-navy md:text-4xl">
            Attorneys in {city.name}, Texas
          </h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
            {intro}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {result.total.toLocaleString()} attorney
            {result.total !== 1 ? "s" : ""} listed
          </p>
        </div>

        {/* Practice area tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          <Link
            href={`/city/${slug}`}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              !query.category
                ? "bg-navy text-white"
                : "bg-white text-navy ring-1 ring-border hover:bg-surface"
            }`}
          >
            All Areas
          </Link>
          {categories.slice(0, 10).map((cat) => (
            <Link
              key={cat.slug}
              href={`/city/${slug}?category=${cat.slug}`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                query.category === cat.slug
                  ? "bg-navy text-white"
                  : "bg-white text-navy ring-1 ring-border hover:bg-surface"
              }`}
            >
              {cat.name}
            </Link>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-4">
          <div className="lg:col-span-3">
            {result.attorneys.length > 0 ? (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {result.attorneys.map((attorney) => (
                    <AttorneyCard key={attorney.id} attorney={attorney} />
                  ))}
                </div>
                <div className="mt-10">
                  <Pagination
                    currentPage={result.page}
                    totalPages={result.totalPages}
                    basePath={`/city/${slug}`}
                    searchParams={{ category: query.category }}
                  />
                </div>
              </>
            ) : (
              <div className="rounded-xl border bg-white p-12 text-center">
                <p className="text-muted-foreground">
                  No attorneys found in {city.name} yet.
                </p>
              </div>
            )}
          </div>

          <aside className="lg:col-span-1">
            <AdBanner settings={settings} position="sidebar" />
          </aside>
        </div>

        <FaqSection
          title={`FAQ — Finding Attorneys in ${city.name}`}
          faqs={faqs}
        />
      </div>
    </>
  );
}

// Pre-render known city slugs when available at build time
export async function generateStaticParams() {
  const { getTopCities } = await import("@/lib/supabase/queries");
  const cities = await getTopCities(100);
  return cities.map((city) => ({ slug: city.slug }));
}
