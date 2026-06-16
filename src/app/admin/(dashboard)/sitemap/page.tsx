import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { AdminSitemapPageClient } from "@/components/admin/AdminSitemapPageClient";

export default async function AdminSitemapPage() {
  const settings = await getSiteSettingsMap();
  return <AdminSitemapPageClient initialSettings={settings} />;
}
