import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { createAdminClient } from "@/lib/supabase/server";

/** GET /api/admin/attorneys — list with filters */
export async function GET(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";
  const city = searchParams.get("city") ?? "";
  const category = searchParams.get("category") ?? "";
  const page = Number(searchParams.get("page") ?? 1);
  const perPage = Number(searchParams.get("perPage") ?? 25);
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  const supabase = await createAdminClient();
  let query = supabase.from("attorneys").select("*", { count: "exact" });

  if (search) {
    query = query.or(
      `name.ilike.%${search}%,city.ilike.%${search}%,phone.ilike.%${search}%`,
    );
  }
  if (status && status !== "all") {
    query = query.eq("status", status);
  }
  if (city) {
    query = query.ilike("city", city);
  }
  if (category) {
    query = query.ilike("main_category", `%${category}%`);
  }

  query = query.order("created_at", { ascending: false }).range(from, to);

  const { data, count, error } = await query;

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    attorneys: data ?? [],
    total: count ?? 0,
    page,
    perPage,
    totalPages: Math.ceil((count ?? 0) / perPage),
  });
}

/** PATCH /api/admin/attorneys — bulk update (publish, delete) */
export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const body = (await request.json()) as {
    ids: string[];
    action: "publish" | "unpublish" | "archive" | "delete" | "feature" | "unfeature";
  };

  if (!body.ids?.length) {
    return NextResponse.json({ error: "No IDs provided" }, { status: 400 });
  }

  const supabase = await createAdminClient();

  if (body.action === "delete") {
    const { error } = await supabase.from("attorneys").delete().in("id", body.ids);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ success: true, deleted: body.ids.length });
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  switch (body.action) {
    case "publish":
      updates.status = "published";
      updates.published_at = new Date().toISOString();
      break;
    case "unpublish":
      updates.status = "draft";
      break;
    case "archive":
      updates.status = "archived";
      break;
    case "feature":
      updates.is_featured = true;
      break;
    case "unfeature":
      updates.is_featured = false;
      break;
  }

  const { error } = await supabase
    .from("attorneys")
    .update(updates)
    .in("id", body.ids);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, updated: body.ids.length });
}

/** GET export handled via ?export=csv query on GET - add separate logic */
