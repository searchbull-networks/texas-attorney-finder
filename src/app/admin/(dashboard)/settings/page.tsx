import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { AdminSettingsPageClient } from "@/components/admin/AdminSettingsPageClient";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettingsMap();
  return <AdminSettingsPageClient initialSettings={settings} />;
}
