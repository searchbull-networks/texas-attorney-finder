import { NextResponse } from "next/server";
import { getSiteSettingsMap } from "@/lib/supabase/queries";

/** Serves IndexNow key verification content (rewritten from /{key}.txt) */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const key = searchParams.get("key");

  if (!key) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const settings = await getSiteSettingsMap();
  const configuredKey = settings.indexnow_key?.trim();

  if (!configuredKey || key !== configuredKey) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return new NextResponse(configuredKey, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
