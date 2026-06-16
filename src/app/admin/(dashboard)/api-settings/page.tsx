import { AdminApiSettingsPageClient } from "@/components/admin/AdminApiSettingsPageClient";

export const dynamic = "force-dynamic";
import {
  getAllCities,
  getCategories,
  getSiteSettingsMap,
} from "@/lib/supabase/queries";

/** Strip secret key before sending settings to the browser */
function sanitizeSettingsForClient(
  settings: Record<string, string>,
): Record<string, string> {
  const safe = { ...settings };
  if (safe.openai_api_key?.trim()) {
    safe.openai_api_key = "••••••••";
  }
  return safe;
}

export default async function AdminApiSettingsPage() {
  const [settings, cities, categories] = await Promise.all([
    getSiteSettingsMap(),
    getAllCities(),
    getCategories(),
  ]);

  return (
    <AdminApiSettingsPageClient
      initialSettings={sanitizeSettingsForClient(settings)}
      hasStoredApiKey={Boolean(settings.openai_api_key?.trim())}
      cities={cities}
      categories={categories}
    />
  );
}
