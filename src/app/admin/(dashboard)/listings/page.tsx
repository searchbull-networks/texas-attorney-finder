import { createAdminClient } from "@/lib/supabase/server";
import { ListingsManager } from "@/components/admin/ListingsManager";

export default async function AdminListingsPage() {
  const supabase = await createAdminClient();

  const [{ data: cityRows }, { data: catRows }] = await Promise.all([
    supabase.from("attorneys").select("city").not("city", "is", null),
    supabase.from("attorneys").select("main_category").not("main_category", "is", null),
  ]);

  const cities = [...new Set((cityRows ?? []).map((r) => r.city).filter(Boolean))].sort() as string[];
  const categories = [...new Set((catRows ?? []).map((r) => r.main_category).filter(Boolean))].sort() as string[];

  return <ListingsManager cities={cities} categories={categories} />;
}
