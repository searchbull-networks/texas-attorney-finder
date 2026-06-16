import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { syncCategoriesFromListings } from "@/lib/category-sync";
import { buildCategoryOfferingServicesPayload } from "@/lib/category-offering";
import { generateCategorySlug } from "@/lib/slug";
import { createAdminClient } from "@/lib/supabase/server";
import type { CategoryOfferingServices } from "@/types";

interface CategoryBody {
  name?: string;
  slug?: string;
  description?: string | null;
  icon?: string | null;
  image?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  offering_services?: CategoryOfferingServices | null;
  offering_description?: string;
  offering_services_list?: string[];
}

function normalizeOfferingServices(body: CategoryBody) {
  if (body.offering_services !== undefined) {
    if (body.offering_services === null) return null;
    return buildCategoryOfferingServicesPayload(
      body.offering_services.description,
      body.offering_services.services,
    );
  }

  if (
    body.offering_description !== undefined ||
    body.offering_services_list !== undefined
  ) {
    return buildCategoryOfferingServicesPayload(
      body.offering_description ?? "",
      body.offering_services_list ?? [],
    );
  }

  return undefined;
}

function buildCategoryPayload(body: CategoryBody, forCreate = false) {
  const payload: Record<string, unknown> = {};

  if (body.name !== undefined) payload.name = body.name.trim();
  if (body.slug !== undefined) payload.slug = body.slug.trim();
  if (body.description !== undefined) {
    payload.description = body.description?.trim() || null;
  }
  if (body.icon !== undefined) payload.icon = body.icon?.trim() || null;
  if (body.image !== undefined) payload.image = body.image?.trim() || null;
  if (body.meta_title !== undefined) {
    payload.meta_title = body.meta_title?.trim() || null;
  }
  if (body.meta_description !== undefined) {
    payload.meta_description = body.meta_description?.trim() || null;
  }

  const offering = normalizeOfferingServices(body);
  if (offering !== undefined) payload.offering_services = offering;

  if (forCreate) {
    const name = String(payload.name ?? "").trim();
    if (!name) return { error: "Name is required" as const };

    payload.name = name;
    payload.slug =
      String(payload.slug ?? "").trim() || generateCategorySlug(name);
  }

  return { payload };
}

/** GET /api/admin/categories — list with search */
export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? "";
  const page = Number(searchParams.get("page") ?? 1);
  const perPage = Number(searchParams.get("perPage") ?? 25);
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const supabase = await createAdminClient();
  let query = supabase.from("categories").select("*", { count: "exact" });

  if (search) {
    query = query.or(`name.ilike.%${search}%,slug.ilike.%${search}%`);
  }

  query = query.order("attorney_count", { ascending: false }).range(from, to);

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    categories: data ?? [],
    total: count ?? 0,
    page,
    perPage,
    totalPages: Math.ceil((count ?? 0) / perPage),
  });
}

/** POST /api/admin/categories — create category or sync from listings */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  let body: CategoryBody & { action?: string };
  try {
    body = (await request.json()) as CategoryBody & { action?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const supabase = await createAdminClient();

  if (body.action === "sync") {
    try {
      const result = await syncCategoriesFromListings(supabase);
      return NextResponse.json({ success: true, ...result });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Category sync failed";
      return NextResponse.json({ error: message }, { status: 500 });
    }
  }

  const built = buildCategoryPayload(body, true);
  if ("error" in built) {
    return NextResponse.json({ error: built.error }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("categories")
    .insert(built.payload)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ category: data });
}
