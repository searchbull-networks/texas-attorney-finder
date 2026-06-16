-- =============================================================================
-- TEXAS ATTORNEY FINDER — DATABASE SCHEMA
-- Run this entire file in Supabase → SQL Editor → New query → Run
-- =============================================================================

-- -----------------------------------------------------------------------------
-- ATTORNEYS TABLE
-- The main directory listings. Each row is one law firm or attorney scraped
-- from your CSV import. Stores contact info, location, ratings, images, and
-- whether the listing is draft, published, or archived.
-- -----------------------------------------------------------------------------
CREATE TABLE attorneys (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  place_id TEXT UNIQUE,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  link TEXT,
  reviews INTEGER DEFAULT 0,
  rating DECIMAL(2,1) DEFAULT 0,
  website TEXT,
  phone TEXT,
  featured_image TEXT,
  main_category TEXT,
  categories TEXT[],
  workday_timing TEXT,
  closed_on TEXT,
  address TEXT,
  city TEXT,
  state TEXT DEFAULT 'Texas',
  zip_code TEXT,
  reviews_per_rating JSONB,
  reviews_link TEXT,
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  plus_code TEXT,
  detailed_address JSONB,
  cid TEXT,
  about JSONB,
  hours JSONB,
  most_popular_times JSONB,
  popular_times JSONB,
  image_count INTEGER DEFAULT 0,
  images TEXT[],
  featured_images TEXT[],
  featured_reviews JSONB,
  query TEXT,
  detailed_reviews JSONB,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  is_featured BOOLEAN DEFAULT false,
  is_verified BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- CITIES TABLE
-- One row per Texas city that has attorney listings. Used for city landing
-- pages like /cities/houston and for filtering attorneys by location.
-- attorney_count is updated when you import or publish listings.
-- -----------------------------------------------------------------------------
CREATE TABLE cities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  state TEXT DEFAULT 'Texas',
  description TEXT,
  meta_title TEXT,
  meta_description TEXT,
  attorney_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- CATEGORIES TABLE (practice areas)
-- Legal practice areas such as "Personal Injury", "Family Law", etc.
-- Used for category pages like /categories/personal-injury and filters.
-- -----------------------------------------------------------------------------
CREATE TABLE categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  image TEXT,
  meta_title TEXT,
  meta_description TEXT,
  offering_services JSONB,
  attorney_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- SITE SETTINGS TABLE
-- Key/value store for admin-configurable options: site name, logo, Google
-- Analytics ID, AdSense slots, contact email, etc. Your admin dashboard
-- reads and writes these without redeploying the site.
-- -----------------------------------------------------------------------------
CREATE TABLE site_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- ADMIN USERS TABLE
-- Tracks who can access the admin dashboard. Separate from Supabase Auth
-- users — you can link them by email when you build login later.
-- -----------------------------------------------------------------------------
CREATE TABLE admin_users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  role TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Default site settings (run once on a fresh project)
INSERT INTO site_settings (key, value) VALUES
('site_name', 'Texas Attorney Finder'),
('site_description', 'Find the best attorneys, lawyers and law firms in Texas'),
('site_logo', ''),
('site_favicon', ''),
('ga_id', ''),
('adsense_id', ''),
('adsense_slot_header', ''),
('adsense_slot_sidebar', ''),
('adsense_slot_infeed', ''),
('header_scripts', ''),
('footer_scripts', ''),
('indexnow_key', ''),
('google_search_console', ''),
('bing_webmaster', ''),
('ads_txt_content', ''),
('contact_email', ''),
('contact_phone', ''),
('openai_api_key', ''),
('openai_model', 'gpt-4o-mini');

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- Supabase enforces access rules at the database level. Even if someone
-- has your anon key, they can only do what these policies allow.
-- -----------------------------------------------------------------------------
ALTER TABLE attorneys ENABLE ROW LEVEL SECURITY;
ALTER TABLE cities ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read published attorney listings (not drafts or archived)
CREATE POLICY "Public can read published attorneys" ON attorneys
  FOR SELECT USING (status = 'published');

-- Anyone can read cities, categories, and public site settings
CREATE POLICY "Public can read cities" ON cities FOR SELECT USING (true);
CREATE POLICY "Public can read categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public can read settings" ON site_settings FOR SELECT USING (true);

-- -----------------------------------------------------------------------------
-- INDEXES
-- Speed up common queries: filter by city, slug lookups, sort by rating, etc.
-- -----------------------------------------------------------------------------
CREATE INDEX idx_attorneys_city ON attorneys(city);
CREATE INDEX idx_attorneys_status ON attorneys(status);
CREATE INDEX idx_attorneys_slug ON attorneys(slug);
CREATE INDEX idx_attorneys_main_category ON attorneys(main_category);
CREATE INDEX idx_attorneys_rating ON attorneys(rating DESC);
CREATE INDEX idx_cities_slug ON cities(slug);
CREATE INDEX idx_categories_slug ON categories(slug);
