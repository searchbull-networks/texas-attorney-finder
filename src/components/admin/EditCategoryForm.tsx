"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Loader2, Save, Trash2, Sparkles, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { parseCategoryOfferingServices } from "@/lib/category-offering";
import { generateCategorySlug } from "@/lib/slug";
import type { Category } from "@/types";

interface EditCategoryFormProps {
  category?: Category | null;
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
    <div className="space-y-4 rounded-xl border bg-white p-6">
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

/** Create or edit a category (maps to listing main_category) */
export function EditCategoryForm({ category }: EditCategoryFormProps) {
  const router = useRouter();
  const isNew = !category;
  const offering = parseCategoryOfferingServices(category?.offering_services);

  const [form, setForm] = useState({
    name: category?.name ?? "",
    slug: category?.slug ?? "",
    description: category?.description ?? "",
    icon: category?.icon ?? "",
    image: category?.image ?? "",
    meta_title: category?.meta_title ?? "",
    meta_description: category?.meta_description ?? "",
    offering_description: offering?.description ?? "",
    offering_services: (offering?.services ?? []).join("\n"),
  });
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "name" && isNew) {
        next.slug = generateCategorySlug(value);
      }
      return next;
    });
  }

  async function handleSave() {
    setSaving(true);
    setMessage(null);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || generateCategorySlug(form.name),
      description: form.description.trim() || null,
      icon: form.icon.trim() || null,
      image: form.image.trim() || null,
      meta_title: form.meta_title.trim() || null,
      meta_description: form.meta_description.trim() || null,
      offering_description: form.offering_description.trim(),
      offering_services_list: form.offering_services
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    };

    try {
      const res = await fetch(
        isNew ? "/api/admin/categories" : `/api/admin/categories/${category!.id}`,
        {
          method: isNew ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");

      setMessage({ type: "success", text: "Category saved." });
      if (isNew && data.category?.id) {
        router.push(`/admin/categories/${data.category.id}`);
        router.refresh();
      } else {
        router.refresh();
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Save failed",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerateSeo() {
    if (!category?.id) return;

    setGenerating(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/openai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "category", id: category.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Generation failed");

      const content = data.content as {
        description?: string;
        meta_title?: string;
        meta_description?: string;
        offering_description?: string;
        offering_services?: string[];
      };

      setForm((prev) => ({
        ...prev,
        description: content.description ?? prev.description,
        meta_title: content.meta_title ?? prev.meta_title,
        meta_description: content.meta_description ?? prev.meta_description,
        offering_description:
          content.offering_description ?? prev.offering_description,
        offering_services:
          content.offering_services?.join("\n") ?? prev.offering_services,
      }));
      setMessage({ type: "success", text: "AI content generated — review and save." });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Generation failed",
      });
    } finally {
      setGenerating(false);
    }
  }

  async function handleDelete() {
    if (!category?.id) return;
    if (
      !window.confirm(
        `Delete "${category.name}"? Listings with this main_category are not removed.`,
      )
    ) {
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      router.push("/admin/categories");
      router.refresh();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Delete failed",
      });
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" size="sm" render={<Link href="/admin/categories" />}>
          <ArrowLeft className="size-4" />
          Back to Categories
        </Button>
        {!isNew && category?.slug && (
          <Button
            variant="outline"
            size="sm"
            render={
              <Link href={`/category/${category.slug}`} target="_blank" />
            }
          >
            View Public Page
          </Button>
        )}
      </div>

      {message && (
        <Alert variant={message.type === "error" ? "destructive" : "default"}>
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      <FormSection
        title="Basic Info"
        description="Name should match the main_category value on attorney listings."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category Name" id="name" hint="Matches listing main_category">
            <Input
              id="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Personal injury attorney"
            />
          </Field>
          <Field label="URL Slug" id="slug">
            <Input
              id="slug"
              value={form.slug}
              onChange={(e) => update("slug", e.target.value)}
              placeholder="personal-injury-attorney"
            />
          </Field>
        </div>

        {!isNew && (
          <p className="text-sm text-muted-foreground">
            {category?.attorney_count ?? 0} listing
            {(category?.attorney_count ?? 0) === 1 ? "" : "s"} use this
            main_category
          </p>
        )}
      </FormSection>

      <FormSection
        title="Image & Icon"
        description="Image appears on the public category page. Icon is optional metadata."
      >
        <Field
          label="Image URL"
          id="image"
          hint="Direct link to a hero or card image (JPG, PNG, WebP)."
        >
          <Input
            id="image"
            value={form.image}
            onChange={(e) => update("image", e.target.value)}
            placeholder="https://example.com/category-image.jpg"
          />
        </Field>

        {form.image.trim() && (
          <div className="relative h-40 overflow-hidden rounded-lg border bg-surface">
            <Image
              src={form.image.trim()}
              alt="Category preview"
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        )}

        <Field label="Icon" id="icon" hint="Optional icon name or emoji">
          <Input
            id="icon"
            value={form.icon}
            onChange={(e) => update("icon", e.target.value)}
            placeholder="scale"
          />
        </Field>
      </FormSection>

      <FormSection title="Page Content">
        <Field label="Description" id="description">
          <Textarea
            id="description"
            rows={5}
            value={form.description}
            onChange={(e) => update("description", e.target.value)}
            placeholder="Overview shown on the category page..."
          />
        </Field>
      </FormSection>

      <FormSection title="SEO">
        <Field label="Meta Title" id="meta_title">
          <Input
            id="meta_title"
            value={form.meta_title}
            onChange={(e) => update("meta_title", e.target.value)}
          />
        </Field>
        <Field label="Meta Description" id="meta_description">
          <Textarea
            id="meta_description"
            rows={3}
            value={form.meta_description}
            onChange={(e) => update("meta_description", e.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Offering Services"
        description="Shown on listing pages for attorneys in this category."
      >
        <Field label="Offering Description" id="offering_description">
          <Textarea
            id="offering_description"
            rows={3}
            value={form.offering_description}
            onChange={(e) => update("offering_description", e.target.value)}
          />
        </Field>
        <Field
          label="Services List"
          id="offering_services"
          hint="One service per line"
        >
          <Textarea
            id="offering_services"
            rows={6}
            value={form.offering_services}
            onChange={(e) => update("offering_services", e.target.value)}
            placeholder={"Initial consultation\nCase evaluation\nCourt representation"}
          />
        </Field>
      </FormSection>

      <div className="flex flex-wrap gap-3">
        <Button
          className="bg-navy text-white hover:bg-navy-light"
          disabled={saving || !form.name.trim()}
          onClick={() => void handleSave()}
        >
          {saving ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {isNew ? "Create Category" : "Save Changes"}
        </Button>

        {!isNew && (
          <>
            <Button
              variant="outline"
              disabled={generating}
              onClick={() => void handleGenerateSeo()}
            >
              {generating ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              Generate with AI
            </Button>
            <Button
              variant="destructive"
              disabled={saving}
              onClick={() => void handleDelete()}
            >
              <Trash2 className="size-4" />
              Delete
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
