import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { AdminIndexNowPageClient } from "@/components/admin/AdminIndexNowPageClient";

export default async function AdminIndexNowPage() {
  const settings = await getSiteSettingsMap();
  return <AdminIndexNowPageClient initialSettings={settings} />;
}
