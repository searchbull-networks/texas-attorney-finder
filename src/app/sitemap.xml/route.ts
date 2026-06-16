import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/seo";

export interface SitemapUrl {
  loc: string;
  lastmod?: string;
  changefreq: "daily" | "weekly" | "monthly";
  priority: number;
}

function formatDate(iso?: string | null): string | undefined {
  if (!iso) return undefined;
  return new Date(iso).toISOString().split("T")[0];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/** Dynamic sitemap.xml with priority, changefreq, and lastmod */
export async function GET() {
  const supabase = await createClient();
  const siteUrl = getSiteUrl();

  const [attorneys, cities, categories] = await Promise.all([
    supabase
      .from("attorneys")
      .select("slug, updated_at")
      .eq("status", "published"),
    supabase.from("cities").select("slug, created_at"),
    supabase.from("categories").select("slug, created_at"),
  ]);

  const urls: SitemapUrl[] = [
    { loc: siteUrl, changefreq: "daily", priority: 1.0 },
    { loc: `${siteUrl}/attorneys`, changefreq: "daily", priority: 0.9 },
  ];

  for (const city of cities.data ?? []) {
    urls.push({
      loc: `${siteUrl}/city/${city.slug}`,
      lastmod: formatDate(city.created_at),
      changefreq: "weekly",
      priority: 0.85,
    });
  }

  for (const cat of categories.data ?? []) {
    urls.push({
      loc: `${siteUrl}/category/${cat.slug}`,
      lastmod: formatDate(cat.created_at),
      changefreq: "weekly",
      priority: 0.85,
    });
  }

  for (const attorney of attorneys.data ?? []) {
    urls.push({
      loc: `${siteUrl}/listing/${attorney.slug}`,
      lastmod: formatDate(attorney.updated_at),
      changefreq: "weekly",
      priority: 0.8,
    });
  }

  const staticPages = [
    "/about",
    "/contact",
    "/privacy-policy",
    "/disclaimer",
  ] as const;

  for (const path of staticPages) {
    urls.push({
      loc: `${siteUrl}${path}`,
      changefreq: "monthly",
      priority: 0.5,
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>${entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ""}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority.toFixed(1)}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
