import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { AdminSeoPageClient } from "@/components/admin/AdminSeoPageClient";

export default async function AdminSeoPage() {
  const settings = await getSiteSettingsMap();
  return <AdminSeoPageClient initialSettings={settings} />;
}
