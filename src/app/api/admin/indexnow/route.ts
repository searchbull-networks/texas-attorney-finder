import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { createAdminClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/seo";

/** POST /api/admin/indexnow — submit published URLs to IndexNow */
export async function POST() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const supabase = await createAdminClient();
  const { data: settings } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["indexnow_key"]);

  const indexnowKey = settings?.find((s) => s.key === "indexnow_key")?.value;

  if (!indexnowKey) {
    return NextResponse.json({ error: "IndexNow API key not configured" }, { status: 400 });
  }

  const { data: attorneys } = await supabase
    .from("attorneys")
    .select("slug")
    .eq("status", "published");

  const siteUrl = getSiteUrl();
  const urlList = (attorneys ?? []).map((a) => `${siteUrl}/listing/${a.slug}`);

  // Also submit main pages
  urlList.unshift(
    siteUrl,
    `${siteUrl}/attorneys`,
  );

  const host = new URL(siteUrl).host;

  const response = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      host,
      key: indexnowKey,
      keyLocation: `${siteUrl}/${indexnowKey}.txt`,
      urlList: urlList.slice(0, 10000),
    }),
  });

  const now = new Date().toISOString();
  const log = {
    date: now,
    urlsSubmitted: urlList.length,
    status: response.status,
    ok: response.ok,
  };

  await supabase.from("site_settings").upsert(
    [
      { key: "indexnow_last_submission", value: now, updated_at: now },
      { key: "indexnow_last_log", value: JSON.stringify(log), updated_at: now },
    ],
    { onConflict: "key" },
  );

  return NextResponse.json(log);
}

/** GET — last submission log */
export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["indexnow_key", "indexnow_last_submission", "indexnow_last_log", "indexnow_auto_submit"]);

  const map: Record<string, string> = {};
  for (const row of data ?? []) {
    map[row.key] = row.value ?? "";
  }

  let lastLog = null;
  try {
    lastLog = JSON.parse(map.indexnow_last_log ?? "null");
  } catch {
    lastLog = null;
  }

  return NextResponse.json({
    key: map.indexnow_key ?? "",
    lastSubmission: map.indexnow_last_submission ?? null,
    autoSubmit: map.indexnow_auto_submit === "true",
    lastLog,
  });
}
