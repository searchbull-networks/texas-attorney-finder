import { getSiteSettingsMap } from "@/lib/supabase/queries";
import { AdminAdsTxtPageClient } from "@/components/admin/AdminAdsTxtPageClient";

export default async function AdminAdsTxtPage() {
  const settings = await getSiteSettingsMap();
  return <AdminAdsTxtPageClient initialSettings={settings} />;
}
