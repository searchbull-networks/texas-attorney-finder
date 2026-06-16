import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Phone,
  Globe,
  MapPin,
  ExternalLink,
  Share2,
  Flag,
} from "lucide-react";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { StarRating } from "@/components/public/StarRating";
import { AttorneyGridSection } from "@/components/public/AttorneyGridSection";
import { SchemaMarkup } from "@/components/public/SchemaMarkup";
import { FaqSection } from "@/components/public/FaqSection";
import { AdBanner } from "@/components/public/AdBanner";
import { ImageGallery } from "@/components/public/ImageGallery";
import { ListingReviewsSection } from "@/components/public/ListingReviewsSection";
import { ListingIntroduction } from "@/components/public/ListingIntroduction";
import { ListingMapEmbed } from "@/components/public/ListingMapEmbed";
import { ListingServicesSection } from "@/components/public/ListingServicesSection";
import { SidebarBusinessHours } from "@/components/public/SidebarBusinessHours";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  getAttorneyBySlug,
  getAttorneysByCategory,
  getCategoryByMainCategory,
  getNearbyAttorneys,
  getSiteSettingsMap,
} from "@/lib/supabase/queries";
import {
  getListingAboutText,
  getAttorneyFaqs,
  getGalleryImages,
  hasBusinessHours,
  parseReviews,
  parseReviewsPerRating,
  totalFromBreakdown,
} from "@/lib/attorney-helpers";
import { getListingOfferingServices } from "@/lib/category-offering";
import {
  pageMetaToMetadata,
  generateAttorneyMeta,
} from "@/lib/seo";

import { generateCitySlug, generateCategorySlug } from "@/lib/slug";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const attorney = await getAttorneyBySlug(slug);

  if (!attorney) {
    return { title: "Attorney Not Found" };
  }

  return pageMetaToMetadata(generateAttorneyMeta(attorney));
}

export async function generateStaticParams() {
  try {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { data } = await supabase
      .from("attorneys")
      .select("slug")
      .eq("status", "published")
      .limit(500);
    return (data ?? []).map((row) => ({ slug: row.slug }));
  } catch {
    return [];
  }
}

export default async function ListingPage({ params }: PageProps) {
  const { slug } = await params;
  const attorney = await getAttorneyBySlug(slug);

  if (!attorney) {
    notFound();
  }

  const [nearbyAttorneys, categoryAttorneys, mainCategoryRecord, settings] =
    await Promise.all([
    getNearbyAttorneys(attorney.city, attorney.slug),
    getAttorneysByCategory(
      attorney.main_category,
      attorney.slug,
      6,
      attorney.categories ?? [],
    ),
    getCategoryByMainCategory(attorney.main_category),
    getSiteSettingsMap(),
  ]);

  const categoryLabel =
    attorney.main_category ?? attorney.categories?.[0] ?? "Legal Services";

  const aboutText = getListingAboutText(attorney);
  const galleryImages = getGalleryImages(
    attorney.images,
    attorney.featured_images,
    attorney.featured_image,
  );
  const reviewsBreakdown = parseReviewsPerRating(attorney.reviews_per_rating);
  const featuredReviews = parseReviews(attorney.featured_reviews);
  const reviewTotal =
    attorney.reviews > 0
      ? attorney.reviews
      : totalFromBreakdown(reviewsBreakdown);
  const faqs = getAttorneyFaqs(attorney);
  const offeringServices = getListingOfferingServices(
    attorney.main_category,
    attorney.categories,
    mainCategoryRecord,
  );

  const citySlug = attorney.city ? generateCitySlug(attorney.city) : null;
  const categorySlug = categoryLabel
    ? generateCategorySlug(categoryLabel)
    : null;
  const breadcrumbItems = [
    ...(attorney.city && citySlug
      ? [{ label: attorney.city, href: `/city/${citySlug}` }]
      : []),
    { label: attorney.name },
  ];

  const shareUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? "https://texasattorneyfinder.com"}/listing/${slug}`;

  return (
    <>
      <SchemaMarkup type="attorney" attorney={attorney} />

      {/* Hero */}
      <section className="relative h-64 bg-navy md:h-80">
        {attorney.featured_image ? (
          <Image
            src={attorney.featured_image}
            alt={attorney.name}
            fill
            className="object-cover opacity-40"
            priority
            unoptimized
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-navy to-navy-light" />
        )}
        <div className="absolute inset-0 bg-navy/60" />
        <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-end px-4 pb-8 sm:px-6 lg:px-8">
          <h1 className="font-heading text-3xl font-bold text-white md:text-4xl lg:text-5xl">
            {attorney.name}
          </h1>
          <div className="mt-3">
            <StarRating
              rating={attorney.rating}
              reviews={attorney.reviews}
              size="lg"
              className="[&_span]:text-white [&_.text-muted-foreground]:text-white/70"
            />
          </div>
          {attorney.main_category && (
            <Badge className="mt-3 w-fit bg-gold text-navy">{attorney.main_category}</Badge>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Breadcrumb items={breadcrumbItems} />

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Main content — 8 cols */}
          <div className="space-y-10 lg:col-span-8">
            <AdBanner settings={settings} position="infeed" className="mb-6" />

            <ListingIntroduction attorney={attorney} reviewTotal={reviewTotal} />

            <section>
              <h2 className="font-heading text-2xl font-bold text-navy">About</h2>
              <p className="mt-4 leading-relaxed text-muted-foreground">{aboutText}</p>
            </section>

            <ListingServicesSection
              mainCategory={attorney.main_category}
              categories={attorney.categories}
              offering={offeringServices}
            />

            {/* Gallery */}
            {galleryImages.length > 0 && (
              <ImageGallery images={galleryImages} name={attorney.name} />
            )}

            {attorney.latitude != null && attorney.longitude != null && (
              <section>
                <ListingMapEmbed
                  latitude={attorney.latitude}
                  longitude={attorney.longitude}
                  name={attorney.name}
                  address={
                    attorney.address
                      ? `${attorney.address}${attorney.city ? `, ${attorney.city}, ${attorney.state ?? "TX"} ${attorney.zip_code ?? ""}`.trim() : ""}`
                      : null
                  }
                  showHeading
                />
              </section>
            )}

            {/* Reviews with rating breakdown + featured reviews */}
            <ListingReviewsSection
              reviews={featuredReviews}
              breakdown={reviewsBreakdown}
              averageRating={attorney.rating}
              totalReviews={reviewTotal}
            />

            <FaqSection title="Common Questions" faqs={faqs} />

            {attorney.city && (
              <AttorneyGridSection
                compact
                title="Attorneys Near by City"
                subtitle={`Other attorneys in ${attorney.city}, Texas`}
                attorneys={nearbyAttorneys}
                viewAllHref={citySlug ? `/city/${citySlug}` : undefined}
                viewAllLabel={`All attorneys in ${attorney.city}`}
                emptyMessage={`No other attorneys listed in ${attorney.city} yet. Browse all Texas attorneys to find nearby options.`}
              />
            )}

            {categoryLabel && (
              <AttorneyGridSection
                compact
                title="Attorneys by Category"
                subtitle={`Top-rated ${categoryLabel.toLowerCase()} attorneys across Texas`}
                attorneys={categoryAttorneys}
                viewAllHref={categorySlug ? `/category/${categorySlug}` : undefined}
                viewAllLabel={`Browse all ${categoryLabel} attorneys`}
                emptyMessage={`No other ${categoryLabel.toLowerCase()} attorneys listed yet. Check back as new listings are added.`}
              />
            )}
          </div>

          {/* Sidebar — 4 cols */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Contact card */}
            <div className="sticky top-24 space-y-6">
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <h2 className="font-heading text-lg font-semibold text-navy">
                  Contact
                </h2>
                <div className="mt-4 space-y-3">
                  {attorney.phone && (
                    <a
                      href={`tel:${attorney.phone}`}
                      className="flex items-center gap-3 rounded-lg bg-navy px-4 py-3 text-white hover:bg-navy-light"
                    >
                      <Phone className="size-5 shrink-0" />
                      <span className="font-medium">{attorney.phone}</span>
                    </a>
                  )}
                  {attorney.website && (
                    <Button
                      variant="outline"
                      className="w-full justify-start gap-3 border-gold text-navy hover:bg-gold/10"
                      render={
                        <a
                          href={attorney.website}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      <Globe className="size-5" />
                      Visit Website
                      <ExternalLink className="ml-auto size-4 opacity-50" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Map */}
              {attorney.latitude != null && attorney.longitude != null && (
                <ListingMapEmbed
                  latitude={attorney.latitude}
                  longitude={attorney.longitude}
                  name={attorney.name}
                  heightClass="h-48"
                />
              )}

              {/* Business Hours */}
              {hasBusinessHours(attorney) && (
                <SidebarBusinessHours attorney={attorney} />
              )}

              {/* Address */}
              {attorney.address && (
                <div className="rounded-xl border bg-white p-5 shadow-sm">
                  <h3 className="font-heading font-semibold text-navy">Address</h3>
                  <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                    <span>
                      {attorney.address}
                      {attorney.city && (
                        <>
                          <br />
                          {attorney.city}, {attorney.state ?? "TX"}{" "}
                          {attorney.zip_code}
                        </>
                      )}
                    </span>
                  </p>
                </div>
              )}

              {/* Share */}
              <div className="rounded-xl border bg-white p-5 shadow-sm">
                <h3 className="flex items-center gap-2 font-heading font-semibold text-navy">
                  <Share2 className="size-4 text-gold" />
                  Share
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(attorney.name)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-surface px-3 py-1.5 text-xs font-medium text-navy hover:bg-navy hover:text-white"
                  >
                    Twitter
                  </a>
                  <a
                    href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-surface px-3 py-1.5 text-xs font-medium text-navy hover:bg-navy hover:text-white"
                  >
                    Facebook
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-surface px-3 py-1.5 text-xs font-medium text-navy hover:bg-navy hover:text-white"
                  >
                    LinkedIn
                  </a>
                </div>
              </div>

              <AdBanner settings={settings} position="sidebar" />

              {/* Report */}
              <a
                href={`mailto:${settings.contact_email}?subject=Report Listing: ${encodeURIComponent(attorney.name)}&body=Listing URL: ${encodeURIComponent(shareUrl)}`}
                className="flex items-center gap-2 text-xs text-muted-foreground hover:text-destructive"
              >
                <Flag className="size-3.5" />
                Report this listing
              </a>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
