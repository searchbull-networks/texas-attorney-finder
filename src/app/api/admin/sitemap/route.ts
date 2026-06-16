import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { createAdminClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/seo";

/** POST /api/admin/sitemap — generate sitemap URLs list */
export async function POST() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const supabase = await createAdminClient();
  const siteUrl = getSiteUrl();

  const [attorneys, cities, categories] = await Promise.all([
    supabase.from("attorneys").select("slug, updated_at").eq("status", "published"),
    supabase.from("cities").select("slug"),
    supabase.from("categories").select("slug"),
  ]);

  const staticPages = ["", "/attorneys", "/about", "/contact", "/privacy-policy", "/disclaimer"];
  const urls: { loc: string; lastmod?: string }[] = staticPages.map((path) => ({
    loc: `${siteUrl}${path}`,
  }));

  for (const city of cities.data ?? []) {
    urls.push({ loc: `${siteUrl}/city/${city.slug}` });
  }
  for (const cat of categories.data ?? []) {
    urls.push({ loc: `${siteUrl}/category/${cat.slug}` });
  }
  for (const attorney of attorneys.data ?? []) {
    urls.push({
      loc: `${siteUrl}/listing/${attorney.slug}`,
      lastmod: attorney.updated_at ?? undefined,
    });
  }

  const now = new Date().toISOString();

  await supabase.from("site_settings").upsert(
    [
      { key: "sitemap_last_generated", value: now, updated_at: now },
      { key: "sitemap_url_count", value: String(urls.length), updated_at: now },
      { key: "sitemap_urls_json", value: JSON.stringify(urls.slice(0, 500)), updated_at: now },
    ],
    { onConflict: "key" },
  );

  return NextResponse.json({ urls, generatedAt: now, count: urls.length });
}

/** GET — return cached sitemap info */
export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["sitemap_last_generated", "sitemap_url_count", "sitemap_urls_json"]);

  const map: Record<string, string> = {};
  for (const row of data ?? []) {
    map[row.key] = row.value ?? "";
  }

  let urls: { loc: string; lastmod?: string }[] = [];
  try {
    urls = JSON.parse(map.sitemap_urls_json ?? "[]");
  } catch {
    urls = [];
  }

  return NextResponse.json({
    generatedAt: map.sitemap_last_generated ?? null,
    count: Number(map.sitemap_url_count ?? 0),
    urls,
    sitemapUrl: `${getSiteUrl()}/sitemap.xml`,
  });
}
