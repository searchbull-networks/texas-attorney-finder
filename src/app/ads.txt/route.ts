import { NextResponse } from "next/server";
import { getSiteSettingsMap } from "@/lib/supabase/queries";

export async function GET() {
  const settings = await getSiteSettingsMap();
  const content =
    settings.ads_txt_content ||
    "# ads.txt — configure in Admin → Ads.txt\n";

  return new NextResponse(content, {
    headers: { "Content-Type": "text/plain" },
  });
}
