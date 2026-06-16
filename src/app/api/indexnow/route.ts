import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-api";
import { createAdminClient } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/seo";

interface IndexNowRequestBody {
  urls?: string[];
}

/**
 * POST /api/indexnow
 * Submit URLs to IndexNow (Bing/Yandex protocol — also used by Google).
 * Reads indexnow_key from site_settings.
 */
export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const body = (await request.json()) as IndexNowRequestBody;
  const supabase = await createAdminClient();

  const { data: settingsRows } = await supabase
    .from("site_settings")
    .select("key, value")
    .eq("key", "indexnow_key");

  const indexnowKey = settingsRows?.[0]?.value;

  if (!indexnowKey) {
    return NextResponse.json(
      { error: "IndexNow API key not configured in admin settings" },
      { status: 400 },
    );
  }

  let urlList = body.urls ?? [];

  // If no URLs provided, submit all published attorney pages
  if (urlList.length === 0) {
    const { data: attorneys } = await supabase
      .from("attorneys")
      .select("slug")
      .eq("status", "published");

    const siteUrl = getSiteUrl();
    urlList = [
      siteUrl,
      `${siteUrl}/attorneys`,
      ...(attorneys ?? []).map((a) => `${siteUrl}/listing/${a.slug}`),
    ];
  }

  const siteUrl = getSiteUrl();
  const host = new URL(siteUrl).host;

  const payload = {
    host,
    key: indexnowKey,
    keyLocation: `${siteUrl}/${indexnowKey}.txt`,
    urlList: urlList.slice(0, 10000),
  };

  const results: { engine: string; status: number; ok: boolean }[] = [];

  // IndexNow endpoint (used by Bing, Yandex, Seznam, Naver — Google accepts via same protocol)
  const endpoints = [
    { engine: "indexnow.org", url: "https://api.indexnow.org/indexnow" },
    { engine: "bing", url: "https://www.bing.com/indexnow" },
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint.url, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload),
      });
      results.push({
        engine: endpoint.engine,
        status: response.status,
        ok: response.ok,
      });
    } catch {
      results.push({ engine: endpoint.engine, status: 0, ok: false });
    }
  }

  const now = new Date().toISOString();
  const log = {
    date: now,
    urlsSubmitted: urlList.length,
    results,
    allOk: results.every((r) => r.ok),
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

/** GET — return last submission status */
export async function GET() {
  const auth = await requireAdminApi();
  if (auth.response) return auth.response;

  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("site_settings")
    .select("key, value")
    .in("key", ["indexnow_key", "indexnow_last_submission", "indexnow_last_log"]);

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
    lastLog,
  });
}
