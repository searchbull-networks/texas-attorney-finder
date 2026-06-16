-- Add offering services content for listing pages (description + bullet list)
-- Run in Supabase → SQL Editor after schema.sql

ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS offering_services JSONB;

-- Example shape:
-- {
--   "description": "Short overview of services offered in this practice area.",
--   "services": ["Service one", "Service two", "Service three"]
-- }
