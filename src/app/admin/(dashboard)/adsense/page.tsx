import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { AdminAdsensePageClient } from "@/components/admin/AdminAdsensePageClient";

export default async function AdminAdsensePage() {
  const settings = await getSiteSettingsMap();
  return <AdminAdsensePageClient initialSettings={settings} />;
}
