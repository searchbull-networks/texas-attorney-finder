import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { buildCategoryOfferingServicesPayload } from "@/lib/category-offering";
import { createAdminClient } from "@/lib/supabase/server";
import type { CategoryOfferingServices } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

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

/** GET /api/admin/categories/[id] */
export async function GET(_request: Request, { params }: RouteParams) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { id } = await params;
  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({ category: data });
}

/** PATCH /api/admin/categories/[id] */
export async function PATCH(request: Request, { params }: RouteParams) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { id } = await params;
  let body: CategoryBody;
  try {
    body = (await request.json()) as CategoryBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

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

  if (Object.keys(payload).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  const supabase = await createAdminClient();
  const { data, error } = await supabase
    .from("categories")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ category: data });
}

/** DELETE /api/admin/categories/[id] */
export async function DELETE(_request: Request, { params }: RouteParams) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { id } = await params;
  const supabase = await createAdminClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
