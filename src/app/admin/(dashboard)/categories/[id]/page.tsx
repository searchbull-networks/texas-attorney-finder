import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { EditCategoryForm } from "@/components/admin/EditCategoryForm";
import type { Category } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditCategoryPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  return <EditCategoryForm category={data as Category} />;
}
