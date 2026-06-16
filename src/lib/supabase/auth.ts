import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/** Get the current authenticated user (server-side). Returns null if not logged in. */
export async function getAuthUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

/** Redirect to login if not authenticated. Use in server components. */
export async function requireAuth() {
  const user = await getAuthUser();
  if (!user) {
    redirect("/admin/login");
  }
  return user;
}
