"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Attorney, JsonValue } from "@/types";
import { imageUrlsToText, textToImageUrls } from "@/lib/image-urls";

interface EditListingFormProps {
  attorney: Attorney;
}

function jsonToText(value: JsonValue | null | undefined): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

function textToJson(text: string): JsonValue | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as JsonValue;
  } catch {
    return trimmed;
  }
}

function arrayToText(arr: string[] | null | undefined): string {
  return (arr ?? []).join("\n");
}

function textToArray(text: string): string[] | null {
  const items = text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : null;
}

function toNumber(value: string, fallback = 0): number {
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? n : fallback;
}

function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border bg-white p-6 space-y-4">
      <div>
        <h2 className="font-heading text-lg font-semibold text-navy">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  id,
  children,
  hint,
}: {
  label: string;
  id: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Full edit form — every column from CSV import / attorneys table */
export function EditListingForm({ attorney: initial }: EditListingFormProps) {
  const router = useRouter();
  const [form, setForm] = useState({
    place_id: initial.place_id ?? "",
    name: initial.name,
    slug: initial.slug,
    description: initial.description ?? "",
    link: initial.link ?? "",
    reviews: String(initial.reviews ?? 0),
    rating: String(initial.rating ?? 0),
    website: initial.website ?? "",
    phone: initial.phone ?? "",
    featured_image: initial.featured_image ?? "",
    main_category: initial.main_category ?? "",
    categories: arrayToText(initial.categories),
    workday_timing: initial.workday_timing ?? "",
    closed_on: initial.closed_on ?? "",
    address: initial.address ?? "",
    city: initial.city ?? "",
    state: initial.state ?? "Texas",
    zip_code: initial.zip_code ?? "",
    reviews_per_rating: jsonToText(initial.reviews_per_rating),
    reviews_link: initial.reviews_link ?? "",
    latitude: initial.latitude != null ? String(initial.latitude) : "",
    longitude: initial.longitude != null ? String(initial.longitude) : "",
    plus_code: initial.plus_code ?? "",
    detailed_address: jsonToText(initial.detailed_address),
    cid: initial.cid ?? "",
    about: jsonToText(initial.about),
    hours: jsonToText(initial.hours),
    most_popular_times: jsonToText(initial.most_popular_times),
    popular_times: jsonToText(initial.popular_times),
    image_count: String(initial.image_count ?? 0),
    images: imageUrlsToText(initial.images),
    featured_images: imageUrlsToText(initial.featured_images),
    featured_reviews: jsonToText(initial.featured_reviews),
    query: initial.query ?? "",
    detailed_reviews: jsonToText(initial.detailed_reviews),
    status: initial.status,
    is_featured: initial.is_featured,
    is_verified: initial.is_verified,
    published_at: initial.published_at
      ? new Date(initial.published_at).toISOString().slice(0, 16)
      : "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function update(field: string, value: string | boolean) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    setLoading(true);
    setMessage(null);

    const payload = {
      place_id: form.place_id || null,
      name: form.name,
      slug: form.slug,
      description: form.description || null,
      link: form.link || null,
      reviews: Math.round(toNumber(form.reviews)),
      rating: toNumber(form.rating),
      website: form.website || null,
      phone: form.phone || null,
      featured_image: form.featured_image || null,
      main_category: form.main_category || null,
      categories: textToArray(form.categories),
      workday_timing: form.workday_timing || null,
      closed_on: form.closed_on || null,
      address: form.address || null,
      city: form.city || null,
      state: form.state || "Texas",
      zip_code: form.zip_code || null,
      reviews_per_rating: textToJson(form.reviews_per_rating),
      reviews_link: form.reviews_link || null,
      latitude: form.latitude ? toNumber(form.latitude) : null,
      longitude: form.longitude ? toNumber(form.longitude) : null,
      plus_code: form.plus_code || null,
      detailed_address: textToJson(form.detailed_address),
      cid: form.cid || null,
      about: textToJson(form.about),
      hours: textToJson(form.hours),
      most_popular_times: textToJson(form.most_popular_times),
      popular_times: textToJson(form.popular_times),
      image_count: Math.round(toNumber(form.image_count)),
      images: textToImageUrls(form.images),
      featured_images: textToImageUrls(form.featured_images),
      featured_reviews: textToJson(form.featured_reviews),
      query: form.query || null,
      detailed_reviews: textToJson(form.detailed_reviews),
      status: form.status,
      is_featured: form.is_featured,
      is_verified: form.is_verified,
      published_at: form.published_at
        ? new Date(form.published_at).toISOString()
        : null,
    };

    const res = await fetch(`/api/admin/attorneys/${initial.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setMessage(data.error ?? "Save failed");
      return;
    }

    setMessage("Listing saved successfully.");
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("Delete this listing permanently?")) return;
    await fetch(`/api/admin/attorneys/${initial.id}`, { method: "DELETE" });
    router.push("/admin/listings");
  }

  const inputClass = "w-full";
  const selectClass = "h-9 w-full rounded-lg border px-3 text-sm";

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      {message && (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {/* System IDs — read-mostly reference from CSV import */}
      <FormSection title="Import IDs" description="From Google Places / CSV — used for upsert on re-import">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Internal ID" id="id" hint="Read-only">
            <Input id="id" value={initial.id} readOnly className="bg-muted/50" />
          </Field>
          <Field label="Place ID" id="place_id">
            <Input
              id="place_id"
              value={form.place_id}
              onChange={(e) => update("place_id", e.target.value)}
            />
          </Field>
          <Field label="CID" id="cid">
            <Input id="cid" value={form.cid} onChange={(e) => update("cid", e.target.value)} />
          </Field>
          <Field label="Slug (URL)" id="slug">
            <Input id="slug" value={form.slug} onChange={(e) => update("slug", e.target.value)} />
          </Field>
          <Field label="Search Query" id="query">
            <Input id="query" value={form.query} onChange={(e) => update("query", e.target.value)} />
          </Field>
          <Field label="Google Link" id="link">
            <Input id="link" value={form.link} onChange={(e) => update("link", e.target.value)} />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Basic Info">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" id="name">
            <Input id="name" className={inputClass} value={form.name} onChange={(e) => update("name", e.target.value)} />
          </Field>
          <Field label="Main Category" id="main_category">
            <Input
              id="main_category"
              value={form.main_category}
              onChange={(e) => update("main_category", e.target.value)}
            />
          </Field>
          <Field label="Phone" id="phone">
            <Input id="phone" value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </Field>
          <Field label="Website" id="website">
            <Input id="website" value={form.website} onChange={(e) => update("website", e.target.value)} />
          </Field>
        </div>
        <Field label="Description" id="description">
          <Textarea
            id="description"
            rows={5}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
          />
        </Field>
        <Field label="Categories" id="categories" hint="One per line or comma-separated">
          <Textarea
            id="categories"
            rows={3}
            value={form.categories}
            onChange={(e) => update("categories", e.target.value)}
          />
        </Field>
        <Field label="About (JSON or text)" id="about">
          <Textarea
            id="about"
            rows={4}
            className="font-mono text-xs"
            value={form.about}
            onChange={(e) => update("about", e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Location">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Address" id="address">
            <Input id="address" className="sm:col-span-2" value={form.address} onChange={(e) => update("address", e.target.value)} />
          </Field>
          <Field label="City" id="city">
            <Input id="city" value={form.city} onChange={(e) => update("city", e.target.value)} />
          </Field>
          <Field label="State" id="state">
            <Input id="state" value={form.state} onChange={(e) => update("state", e.target.value)} />
          </Field>
          <Field label="ZIP Code" id="zip_code">
            <Input id="zip_code" value={form.zip_code} onChange={(e) => update("zip_code", e.target.value)} />
          </Field>
          <Field label="Plus Code" id="plus_code">
            <Input id="plus_code" value={form.plus_code} onChange={(e) => update("plus_code", e.target.value)} />
          </Field>
          <Field label="Latitude" id="latitude">
            <Input id="latitude" value={form.latitude} onChange={(e) => update("latitude", e.target.value)} />
          </Field>
          <Field label="Longitude" id="longitude">
            <Input id="longitude" value={form.longitude} onChange={(e) => update("longitude", e.target.value)} />
          </Field>
        </div>
        <Field label="Detailed Address (JSON)" id="detailed_address">
          <Textarea
            id="detailed_address"
            rows={4}
            className="font-mono text-xs"
            value={form.detailed_address}
            onChange={(e) => update("detailed_address", e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Ratings & Reviews">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Rating" id="rating">
            <Input id="rating" type="number" step="0.1" min="0" max="5" value={form.rating} onChange={(e) => update("rating", e.target.value)} />
          </Field>
          <Field label="Review Count" id="reviews">
            <Input id="reviews" type="number" value={form.reviews} onChange={(e) => update("reviews", e.target.value)} />
          </Field>
          <Field label="Reviews Link" id="reviews_link">
            <Input id="reviews_link" value={form.reviews_link} onChange={(e) => update("reviews_link", e.target.value)} />
          </Field>
        </div>
        <Field label="Reviews Per Rating (JSON)" id="reviews_per_rating">
          <Textarea
            id="reviews_per_rating"
            rows={3}
            className="font-mono text-xs"
            value={form.reviews_per_rating}
            onChange={(e) => update("reviews_per_rating", e.target.value)}
          />
        </Field>
        <Field label="Featured Reviews (JSON)" id="featured_reviews">
          <Textarea
            id="featured_reviews"
            rows={5}
            className="font-mono text-xs"
            value={form.featured_reviews}
            onChange={(e) => update("featured_reviews", e.target.value)}
          />
        </Field>
        <Field label="Detailed Reviews (JSON)" id="detailed_reviews">
          <Textarea
            id="detailed_reviews"
            rows={5}
            className="font-mono text-xs"
            value={form.detailed_reviews}
            onChange={(e) => update("detailed_reviews", e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Hours & Availability">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Workday Timing" id="workday_timing">
            <Input id="workday_timing" value={form.workday_timing} onChange={(e) => update("workday_timing", e.target.value)} />
          </Field>
          <Field label="Closed On" id="closed_on">
            <Input id="closed_on" value={form.closed_on} onChange={(e) => update("closed_on", e.target.value)} />
          </Field>
        </div>
        <Field label="Hours (JSON)" id="hours">
          <Textarea
            id="hours"
            rows={5}
            className="font-mono text-xs"
            value={form.hours}
            onChange={(e) => update("hours", e.target.value)}
          />
        </Field>
        <Field label="Popular Times (JSON)" id="popular_times">
          <Textarea
            id="popular_times"
            rows={4}
            className="font-mono text-xs"
            value={form.popular_times}
            onChange={(e) => update("popular_times", e.target.value)}
          />
        </Field>
        <Field label="Most Popular Times (JSON)" id="most_popular_times">
          <Textarea
            id="most_popular_times"
            rows={4}
            className="font-mono text-xs"
            value={form.most_popular_times}
            onChange={(e) => update("most_popular_times", e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Images & Media">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Featured Image URL" id="featured_image">
            <Input
              id="featured_image"
              value={form.featured_image}
              onChange={(e) => update("featured_image", e.target.value)}
            />
          </Field>
          <Field label="Image Count" id="image_count">
            <Input
              id="image_count"
              type="number"
              value={form.image_count}
              onChange={(e) => update("image_count", e.target.value)}
            />
          </Field>
        </div>
        {form.featured_image && (
          <div className="relative aspect-video max-w-md overflow-hidden rounded-lg border">
            <Image
              src={form.featured_image}
              alt={form.name}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        )}
        <Field label="Images (URLs, one per line)" id="images">
          <Textarea
            id="images"
            rows={4}
            className="font-mono text-xs"
            value={form.images}
            onChange={(e) => update("images", e.target.value)}
          />
        </Field>
        <Field label="Featured Images (URLs, one per line)" id="featured_images">
          <Textarea
            id="featured_images"
            rows={3}
            className="font-mono text-xs"
            value={form.featured_images}
            onChange={(e) => update("featured_images", e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection title="Publishing">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Status" id="status">
            <select
              id="status"
              value={form.status}
              onChange={(e) => update("status", e.target.value)}
              className={selectClass}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </Field>
          <Field label="Published At" id="published_at">
            <Input
              id="published_at"
              type="datetime-local"
              value={form.published_at}
              onChange={(e) => update("published_at", e.target.value)}
            />
          </Field>
        </div>
        <div className="flex flex-wrap gap-6">
          <div className="flex items-center gap-3">
            <Switch
              checked={form.is_featured}
              onCheckedChange={(c) => update("is_featured", !!c)}
            />
            <Label>Featured listing</Label>
          </div>
          <div className="flex items-center gap-3">
            <Switch
              checked={form.is_verified}
              onCheckedChange={(c) => update("is_verified", !!c)}
            />
            <Label>Verified listing</Label>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 text-sm text-muted-foreground border-t pt-4">
          <p>Created: {new Date(initial.created_at).toLocaleString()}</p>
          <p>Updated: {new Date(initial.updated_at).toLocaleString()}</p>
        </div>
      </FormSection>

      <div className="flex gap-3 sticky bottom-4 rounded-xl border bg-white p-4 shadow-lg">
        <Button
          onClick={() => void handleSave()}
          disabled={loading}
          className="bg-navy text-white hover:bg-navy-light"
        >
          {loading ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          Save All Changes
        </Button>
        <Button variant="destructive" onClick={() => void handleDelete()}>
          <Trash2 className="size-4" />
          Delete
        </Button>
      </div>
    </div>
  );
}
