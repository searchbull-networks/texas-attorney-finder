import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { createAdminClient } from "@/lib/supabase/server";

/** GET /api/admin/settings — load all site_settings */
export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const supabase = await createAdminClient();
  const { data, error } = await supabase.from("site_settings").select("key, value");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const settings: Record<string, string> = {};
  for (const row of data ?? []) {
    settings[row.key] = row.value ?? "";
  }

  const hasOpenAiKey = Boolean(settings.openai_api_key?.trim());
  delete settings.openai_api_key;

  return NextResponse.json({ settings, hasOpenAiKey });
}

/** POST /api/admin/settings — upsert key/value pairs */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const body = (await request.json()) as { settings: Record<string, string> };

  if (!body.settings || typeof body.settings !== "object") {
    return NextResponse.json({ error: "Invalid settings payload" }, { status: 400 });
  }

  const supabase = await createAdminClient();
  const skipIfEmpty = new Set(["openai_api_key"]);
  const maskedKey = /^[•*.\u2022]{4,}$/;

  const rows = Object.entries(body.settings)
    .filter(([key, value]) => {
      const text = String(value).trim();
      if (skipIfEmpty.has(key) && (!text || maskedKey.test(text))) return false;
      return true;
    })
    .map(([key, value]) => ({
    key,
    value: String(value),
    updated_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from("site_settings")
    .upsert(rows, { onConflict: "key" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
