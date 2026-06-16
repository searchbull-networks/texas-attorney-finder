import { NextResponse } from "next/server";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  generateCategorySlug,
  generateCitySlug,
} from "@/lib/slug";
import type { AttorneyInsert } from "@/types";

/** How many attorneys to upsert per database round-trip */
const UPSERT_BATCH_SIZE = 100;

/** One error returned from the import API */
export interface ImportErrorDetail {
  place_id?: string;
  name?: string;
  message: string;
}

/** Summary returned after an import request */
export interface ImportSummary {
  total: number;
  imported: number;
  skipped: number;
  errors: ImportErrorDetail[];
  citiesUpdated: number;
  categoriesUpdated: number;
  finalized: boolean;
}

interface ImportRequestBody {
  attorneys: AttorneyInsert[];
  /** When true, sync cities/categories counts after this batch (send on last batch) */
  finalize?: boolean;
}

/**
 * POST /api/import
 *
 * Admin-only endpoint. Upserts attorney rows using place_id as the conflict key,
 * then optionally rebuilds cities/categories tables and attorney counts.
 */
export async function POST(request: Request) {
  try {
    // --- Auth check: only logged-in admins can import ---
    const authClient = await createClient();
    const {
      data: { user },
    } = await authClient.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as ImportRequestBody;
    const attorneys = body.attorneys ?? [];
    const finalize = body.finalize ?? false;

    if (!Array.isArray(attorneys) || attorneys.length === 0) {
      return NextResponse.json(
        { error: "Request body must include a non-empty attorneys array" },
        { status: 400 },
      );
    }

    const supabase = await createAdminClient();

    const summary: ImportSummary = {
      total: attorneys.length,
      imported: 0,
      skipped: 0,
      errors: [],
      citiesUpdated: 0,
      categoriesUpdated: 0,
      finalized: finalize,
    };

    // --- Upsert attorneys in batches ---
    for (let i = 0; i < attorneys.length; i += UPSERT_BATCH_SIZE) {
      const batch = attorneys.slice(i, i + UPSERT_BATCH_SIZE);

      const rows = batch.map((attorney) => ({
        ...attorney,
        updated_at: new Date().toISOString(),
      }));

      const { data, error } = await supabase
        .from("attorneys")
        .upsert(rows, { onConflict: "place_id" })
        .select("place_id");

      if (error) {
        batch.forEach((attorney) => {
          summary.skipped += 1;
          summary.errors.push({
            place_id: attorney.place_id ?? undefined,
            name: attorney.name,
            message: error.message,
          });
        });
        continue;
      }

      summary.imported += data?.length ?? batch.length;
    }

    // --- After the last batch, sync cities + categories + counts ---
    if (finalize) {
      const syncResult = await syncCitiesAndCategories(supabase);
      summary.citiesUpdated = syncResult.citiesUpdated;
      summary.categoriesUpdated = syncResult.categoriesUpdated;
    }

    return NextResponse.json(summary);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unexpected import error";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * Reads all attorneys, upserts unique cities/categories,
 * then updates attorney_count on each row.
 */
async function syncCitiesAndCategories(supabase: SupabaseClient) {
  const { data: attorneys, error } = await supabase
    .from("attorneys")
    .select("city, main_category");

  if (error || !attorneys) {
    throw new Error(error?.message ?? "Failed to load attorneys for sync");
  }

  // --- Build unique city list ---
  const cityNames = new Set<string>();
  const categoryNames = new Set<string>();

  for (const row of attorneys) {
    if (row.city?.trim()) {
      cityNames.add(row.city.trim());
    }
    if (row.main_category?.trim()) {
      categoryNames.add(row.main_category.trim());
    }
  }

  const cityRows = Array.from(cityNames).map((name) => ({
    name,
    slug: generateCitySlug(name),
    state: "Texas",
  }));

  const categoryRows = Array.from(categoryNames).map((name) => ({
    name,
    slug: generateCategorySlug(name),
  }));

  if (cityRows.length > 0) {
    const { error: cityUpsertError } = await supabase
      .from("cities")
      .upsert(cityRows, { onConflict: "slug" });

    if (cityUpsertError) {
      throw new Error(`City sync failed: ${cityUpsertError.message}`);
    }
  }

  if (categoryRows.length > 0) {
    const { error: categoryUpsertError } = await supabase
      .from("categories")
      .upsert(categoryRows, { onConflict: "slug" });

    if (categoryUpsertError) {
      throw new Error(`Category sync failed: ${categoryUpsertError.message}`);
    }
  }

  // --- Update attorney_count per city ---
  for (const city of cityRows) {
    const { count } = await supabase
      .from("attorneys")
      .select("*", { count: "exact", head: true })
      .eq("city", city.name);

    await supabase
      .from("cities")
      .update({ attorney_count: count ?? 0 })
      .eq("slug", city.slug);
  }

  // --- Update attorney_count per category (matched by main_category name) ---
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

  return {
    citiesUpdated: cityRows.length,
    categoriesUpdated: categoryRows.length,
  };
}
