import type { SupabaseClient } from "@supabase/supabase-js";
import { generateCategorySlug } from "@/lib/slug";

/** Sync categories table from attorneys.main_category and refresh attorney_count */
export async function syncCategoriesFromListings(supabase: SupabaseClient) {
  const { data: attorneys, error } = await supabase
    .from("attorneys")
    .select("main_category");

  if (error || !attorneys) {
    throw new Error(error?.message ?? "Failed to load attorneys for sync");
  }

  const categoryNames = new Set<string>();

  for (const row of attorneys) {
    if (row.main_category?.trim()) {
      categoryNames.add(row.main_category.trim());
    }
  }

  const categoryRows = Array.from(categoryNames).map((name) => ({
    name,
    slug: generateCategorySlug(name),
  }));

  if (categoryRows.length > 0) {
    const { error: categoryUpsertError } = await supabase
      .from("categories")
      .upsert(categoryRows, { onConflict: "slug" });

    if (categoryUpsertError) {
      throw new Error(`Category sync failed: ${categoryUpsertError.message}`);
    }
  }

  for (const category of categoryRows) {
    const { count } = await supabase
      .from("attorneys")
      .select("*", { count: "exact", head: true })
      .eq("main_category", category.name);

    await supabase
      .from("categories")
      .update({ attorney_count: count ?? 0 })
      .eq("slug", category.slug);
  }

  return { categoriesUpdated: categoryRows.length };
}
