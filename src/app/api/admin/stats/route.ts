import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { createAdminClient } from "@/lib/supabase/server";

/** GET /api/admin/stats — dashboard statistics */
export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const supabase = await createAdminClient();

  const [total, published, draft, featured, cities, categories, recent] =
    await Promise.all([
      supabase.from("attorneys").select("*", { count: "exact", head: true }),
      supabase
        .from("attorneys")
        .select("*", { count: "exact", head: true })
        .eq("status", "published"),
      supabase
        .from("attorneys")
        .select("*", { count: "exact", head: true })
        .eq("status", "draft"),
      supabase
        .from("attorneys")
        .select("*", { count: "exact", head: true })
        .eq("is_featured", true),
      supabase.from("cities").select("*", { count: "exact", head: true }),
      supabase.from("categories").select("*", { count: "exact", head: true }),
      supabase
        .from("attorneys")
        .select("id, name, city, status, created_at")
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

  return NextResponse.json({
    totalListings: total.count ?? 0,
    published: published.count ?? 0,
    draft: draft.count ?? 0,
    featured: featured.count ?? 0,
    totalCities: cities.count ?? 0,
    totalCategories: categories.count ?? 0,
    recentImports: recent.data ?? [],
  });
}
