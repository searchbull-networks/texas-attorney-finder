import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { AdminAnalyticsPageClient } from "@/components/admin/AdminAnalyticsPageClient";

export default async function AdminAnalyticsPage() {
  const settings = await getSiteSettingsMap();
  return <AdminAnalyticsPageClient initialSettings={settings} />;
}
