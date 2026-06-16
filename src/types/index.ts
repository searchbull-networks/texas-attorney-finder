/** Allowed publication states for attorney listings. */
export type AttorneyStatus = "draft" | "published" | "archived";

/** Default admin role; extend as you add more roles later. */
export type AdminRole = "admin" | string;

/** Flexible JSONB payloads from CSV imports and Google Places data. */
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export interface Attorney {
  id: string;
  place_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  link: string | null;
  reviews: number;
  rating: number;
  website: string | null;
  phone: string | null;
  featured_image: string | null;
  main_category: string | null;
  categories: string[] | null;
  workday_timing: string | null;
  closed_on: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip_code: string | null;
  reviews_per_rating: JsonValue | null;
  reviews_link: string | null;
  latitude: number | null;
  longitude: number | null;
  plus_code: string | null;
  detailed_address: JsonValue | null;
  cid: string | null;
  about: JsonValue | null;
  hours: JsonValue | null;
  most_popular_times: JsonValue | null;
  popular_times: JsonValue | null;
  image_count: number;
  images: JsonValue[] | string[] | null;
  featured_images: JsonValue[] | string[] | null;
  featured_reviews: JsonValue | null;
  query: string | null;
  detailed_reviews: JsonValue | null;
  status: AttorneyStatus;
  is_featured: boolean;
  is_verified: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface City {
  id: string;
  name: string;
  slug: string;
  state: string | null;
  description: string | null;
  meta_title: string | null;
  meta_description: string | null;
  attorney_count: number;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  image: string | null;
  meta_title: string | null;
  meta_description: string | null;
  offering_services: JsonValue | null;
  attorney_count: number;
  created_at: string;
}

/** Parsed offering services block stored on categories.offering_services */
export interface CategoryOfferingServices {
  description: string;
  services: string[];
}

export interface SiteSettings {
  id: string;
  key: string;
  value: string | null;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: AdminRole;
  created_at: string;
}

/** Partial attorney for inserts (DB defaults id, timestamps, status, etc.). */
export type AttorneyInsert = Partial<
  Omit<Attorney, "id" | "created_at" | "updated_at">
> &
  Pick<Attorney, "name" | "slug">;

/** Partial attorney for updates. */
export type AttorneyUpdate = Partial<Omit<Attorney, "id" | "created_at">>;

export type CityInsert = Partial<Omit<City, "id" | "created_at">> &
  Pick<City, "name" | "slug">;

export type CategoryInsert = Partial<Omit<Category, "id" | "created_at">> &
  Pick<Category, "name" | "slug">;

export type SiteSettingsInsert = Partial<
  Omit<SiteSettings, "id" | "updated_at">
> &
  Pick<SiteSettings, "key">;

export type AdminUserInsert = Partial<Omit<AdminUser, "id" | "created_at">> &
  Pick<AdminUser, "email">;

/** Key-value map built from site_settings rows for easy app config access. */
export type SiteSettingsMap = Record<string, string>;

/** Supabase table name union for typed query helpers. */
export type TableName =
  | "attorneys"
  | "cities"
  | "categories"
  | "site_settings"
  | "admin_users";
