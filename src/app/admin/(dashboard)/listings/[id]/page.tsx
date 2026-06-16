import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { EditListingForm } from "@/components/admin/EditListingForm";
import type { Attorney } from "@/types";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminEditListingPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createAdminClient();
  const { data } = await supabase.from("attorneys").select("*").eq("id", id).maybeSingle();

  if (!data) {
    notFound();
  }

  return <EditListingForm attorney={data as Attorney} />;
}
