-- =============================================================================
-- ADMIN RLS POLICIES (run if you import CSV without SUPABASE_SERVICE_ROLE_KEY)
-- Allows logged-in Supabase Auth users to manage listings from the admin UI.
-- Run in Supabase → SQL Editor after schema.sql
-- =============================================================================

-- Authenticated admins can insert/update/delete attorney listings
CREATE POLICY "Authenticated can manage attorneys" ON attorneys
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can manage cities" ON cities
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can manage categories" ON categories
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated can manage site_settings" ON site_settings
  FOR ALL TO authenticated
  USING (true)
  WITH CHECK (true);
