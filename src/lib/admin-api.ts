import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Verify admin auth for API routes. Returns user or error response. */
export async function requireAdminApi() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      user: null,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  return { user, response: null, supabase };
}
