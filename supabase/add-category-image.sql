-- Add hero/card image URL for category pages
-- Run in Supabase → SQL Editor after schema.sql

ALTER TABLE categories
  ADD COLUMN IF NOT EXISTS image TEXT;
