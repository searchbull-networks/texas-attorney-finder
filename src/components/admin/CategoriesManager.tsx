"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Search,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  RefreshCw,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { parseCategoryOfferingServices } from "@/lib/category-offering";
import type { Category } from "@/types";

export function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      perPage: "25",
    });
    if (search) params.set("search", search);

    const res = await fetch(`/api/admin/categories?${params}`);
    const data = await res.json();
    setCategories(data.categories ?? []);
    setTotal(data.total ?? 0);
    setTotalPages(data.totalPages ?? 1);
    setLoading(false);
  }, [page, search]);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  async function handleSync() {
    setActionLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Sync failed");
      setMessage({
        type: "success",
        text: `Synced ${data.categoriesUpdated ?? 0} categories from listing main_category values.`,
      });
      await fetchCategories();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Sync failed",
      });
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (
      !window.confirm(
        `Delete category "${name}"? This does not remove listings — only the category record.`,
      )
    ) {
      return;
    }

    setActionLoading(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Delete failed");
      await fetchCategories();
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Delete failed",
      });
    } finally {
      setActionLoading(false);
    }
  }

  function seoStatus(category: Category) {
    const hasMeta = Boolean(category.meta_title && category.meta_description);
    const offering = parseCategoryOfferingServices(category.offering_services);
    const hasOffering = Boolean(
      offering?.description && offering.services.length > 0,
    );

    return { hasMeta, hasOffering };
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-muted-foreground">
            Manage practice area categories linked to listing{" "}
            <code className="text-xs">main_category</code> values — name, slug,
            image, SEO, and offering services.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            disabled={actionLoading}
            onClick={() => void handleSync()}
          >
            {actionLoading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Sync from Listings
          </Button>
          <Button
            render={<Link href="/admin/categories/new" />}
            className="bg-navy text-white hover:bg-navy-light"
          >
            <Plus className="size-4" />
            Add Category
          </Button>
        </div>
      </div>

      {message && (
        <Alert variant={message.type === "error" ? "destructive" : "default"}>
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      <div className="rounded-xl border bg-white p-4">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <div className="relative min-w-[240px] flex-1">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or slug..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            {total.toLocaleString()} categor{total === 1 ? "y" : "ies"}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="size-6 animate-spin text-navy" />
          </div>
        ) : categories.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            No categories found. Sync from listings or add one manually.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Attorneys</TableHead>
                <TableHead>Content</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => {
                const { hasMeta, hasOffering } = seoStatus(category);
                return (
                  <TableRow key={category.id}>
                    <TableCell>
                      {category.image ? (
                        <div className="relative size-10 overflow-hidden rounded-md bg-surface">
                          <Image
                            src={category.image}
                            alt=""
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      ) : (
                        <div className="flex size-10 items-center justify-center rounded-md bg-surface text-xs text-muted-foreground">
                          —
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium text-navy">
                      {category.name}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {category.slug}
                    </TableCell>
                    <TableCell>{category.attorney_count}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {category.description ? (
                          <Badge variant="secondary">Description</Badge>
                        ) : null}
                        {hasMeta ? (
                          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
                            SEO
                          </Badge>
                        ) : (
                          <Badge variant="outline">No SEO</Badge>
                        )}
                        {hasOffering ? (
                          <Badge className="bg-gold/20 text-navy hover:bg-gold/20">
                            Offering
                          </Badge>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          render={
                            <Link
                              href={`/category/${category.slug}`}
                              target="_blank"
                            />
                          }
                        >
                          <ExternalLink className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          render={
                            <Link href={`/admin/categories/${category.id}`} />
                          }
                        >
                          <Edit className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={actionLoading}
                          onClick={() =>
                            void handleDelete(category.id, category.name)
                          }
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}

        {totalPages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
