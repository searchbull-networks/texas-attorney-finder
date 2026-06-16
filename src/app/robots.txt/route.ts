import { NextResponse } from "next/server";
import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { getDefaultRobotsTxt } from "@/lib/seo";

/** Serve robots.txt from site_settings or sensible defaults */
export async function GET() {
  const settings = await getSiteSettingsMap();
  const content = settings.robots_txt_content?.trim() || getDefaultRobotsTxt();

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
