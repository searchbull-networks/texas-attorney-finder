import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { AttorneyCard } from "@/components/public/AttorneyCard";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { FaqSection } from "@/components/public/FaqSection";
import { Pagination } from "@/components/public/Pagination";
import { SchemaMarkup } from "@/components/public/SchemaMarkup";
import { AdBanner } from "@/components/public/AdBanner";
import {
  getCategoryBySlug,
  getAttorneys,
  getCitiesForCategory,
  getSiteSettingsMap,
} from "@/lib/supabase/queries";
import {
  pageMetaToMetadata,
  generateCategoryMeta,
  getCategoryFaqs,
  getCategoryIntro,
} from "@/lib/seo";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ city?: string; page?: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) {
    return { title: "Category Not Found" };
  }

  const { total } = await getAttorneys({ categorySlug: slug, perPage: 1 });
  return pageMetaToMetadata(generateCategoryMeta(category, total));
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const page = Number(query.page ?? 1);

  const category = await getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const [result, citiesInCategory, settings] = await Promise.all([
    getAttorneys({
      categorySlug: slug,
      citySlug: query.city,
      page,
      perPage: 12,
    }),
    getCitiesForCategory(category.name),
    getSiteSettingsMap(),
  ]);

  const faqs = getCategoryFaqs(category, result.total, citiesInCategory);
  const intro = getCategoryIntro(category);

  return (
    <>
      <SchemaMarkup
        type="category"
        category={category}
        attorneys={result.attorneys}
      />

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumb
          items={[
            { label: "Practice Areas", href: "/attorneys" },
            { label: category.name },
          ]}
        />

        <div className="mb-8">
          {category.image && (
            <div className="relative mb-6 h-48 overflow-hidden rounded-xl md:h-56">
              <Image
                src={category.image}
                alt={`${category.name} attorneys in Texas`}
                fill
                className="object-cover"
                priority
                unoptimized
              />
              <div className="absolute inset-0 bg-navy/20" />
            </div>
          )}
          <h1 className="font-heading text-3xl font-bold text-navy md:text-4xl">
            Texas {category.name} Attorneys
          </h1>
          <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">
            {intro}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            {result.total.toLocaleString()} attorney
            {result.total !== 1 ? "s" : ""} found
          </p>
        </div>

        {/* City chips */}
        {citiesInCategory.length > 0 && (
          <div className="mb-8">
            <p className="mb-3 text-sm font-medium text-navy">
              Browse by city:
            </p>
            <div className="flex flex-wrap gap-2">
              <Link
                href={`/category/${slug}`}
                className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium ${
                  !query.city
                    ? "bg-navy text-white"
                    : "bg-white text-navy ring-1 ring-border hover:bg-surface"
                }`}
              >
                All Cities
              </Link>
              {citiesInCategory.map((item) => (
                <Link
                  key={item.slug}
                  href={`/category/${slug}?city=${item.slug}`}
                  className={`inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-sm font-medium ${
                    query.city === item.slug
                      ? "bg-navy text-white"
                      : "bg-white text-navy ring-1 ring-border hover:bg-surface"
                  }`}
                >
                  <MapPin className="size-3" />
                  {item.city}
                  <span className="opacity-60">({item.count})</span>
                </Link>
              ))}
            </div>
          </div>
        )}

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
                    basePath={`/category/${slug}`}
                    searchParams={{ city: query.city }}
                  />
                </div>
              </>
            ) : (
              <div className="rounded-xl border bg-white p-12 text-center">
                <p className="text-muted-foreground">
                  No {category.name} attorneys found yet.
                </p>
              </div>
            )}
          </div>

          <aside className="lg:col-span-1">
            <AdBanner settings={settings} position="sidebar" />
          </aside>
        </div>

        <FaqSection
          title={`${category.name} Attorney FAQ`}
          faqs={faqs}
        />
      </div>
    </>
  );
}

export async function generateStaticParams() {
  const { getCategories } = await import("@/lib/supabase/queries");
  const categories = await getCategories();
  return categories.map((category) => ({ slug: category.slug }));
}
